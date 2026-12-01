"""Vision API adapters that avoid exposing credentials in logs."""
from __future__ import annotations

import base64
import threading
import time
from dataclasses import dataclass
from urllib.parse import urlsplit, urlunsplit

import httpx

SUFFIXES = {'messages': '/messages', 'responses': '/responses', 'chat': '/chat/completions'}
TRANSIENT = {408, 425, 429, 500, 502, 503, 504, 524}


class RequestError(RuntimeError):
    def __init__(self, message, *, switch=False):
        super().__init__(message)
        self.switch = switch


@dataclass(frozen=True)
class Endpoint:
    root: str
    protocols: tuple[str, ...]
    official_openai: bool
    official_anthropic: bool


def detect(base_url, model):
    u = urlsplit(base_url.strip())
    if u.scheme not in {'http', 'https'} or not u.hostname or u.query or u.fragment or u.username or u.password:
        raise ValueError('Base URL must be an HTTP(S) API root or endpoint, without embedded credentials or query parameters')
    if u.scheme != 'https' and u.hostname not in {'localhost', '127.0.0.1', '::1'}:
        raise ValueError('Use HTTPS for remote endpoints (HTTP is allowed for loopback only).')
    path = u.path.rstrip('/')
    explicit = None
    for protocol, suffix in SUFFIXES.items():
        if path.endswith(suffix):
            path = path[:-len(suffix)]
            explicit = protocol
            break
    if not path:
        path = '/v1'
    host = u.hostname.lower()
    oa = host == 'api.openai.com'
    anth = host in {'api.anthropic.com', 'api.claude.com'}
    name = model.lower().rsplit('/', 1)[-1]
    if explicit:
        order = (explicit,)
    elif anth:
        order = ('messages',)
    elif oa:
        order = ('responses', 'chat')
    elif host.startswith(('anthropic.', 'claude.')) or 'anthropic' in path.lower().split('/') or name.startswith('claude'):
        order = ('messages', 'chat')
    elif name.startswith(('gpt-', 'o1', 'o3', 'o4')):
        order = ('responses', 'chat')
    else:
        order = ('chat',)
    return Endpoint(urlunsplit((u.scheme, u.netloc, path, '', '')), order, oa, anth)


def packet(protocol, model, system, parts, max_tokens, official_openai=False, legacy_limit=False):
    """Parts are plain text strings or (MIME type, bytes) tuples, in given order."""
    content = []
    for part in parts:
        if isinstance(part, str):
            content.append({'type': 'input_text' if protocol == 'responses' else 'text', 'text': part})
            continue
        mime, image = part
        data = base64.b64encode(image).decode('ascii')
        if protocol == 'messages':
            content.append({'type': 'image', 'source': {'type': 'base64', 'media_type': mime, 'data': data}})
        else:
            url = f'data:{mime};base64,{data}'
            if protocol == 'responses':
                content.append({'type': 'input_image', 'image_url': url})
            else:
                content.append({'type': 'image_url', 'image_url': {'url': url}})
    if protocol == 'messages':
        return dict(model=model, system=system, max_tokens=max_tokens, messages=[{'role': 'user', 'content': content}])
    if protocol == 'responses':
        return dict(model=model, instructions=system, max_output_tokens=max_tokens, store=False,
                    input=[{'role': 'user', 'content': content}])
    limit = 'max_completion_tokens' if official_openai and not legacy_limit else 'max_tokens'
    return {'model': model, limit: max_tokens, 'messages': [{'role': 'system', 'content': system},
                                                          {'role': 'user', 'content': content}]}


def read_answer(protocol, obj):
    if protocol == 'messages':
        return ''.join(c['text'] for c in obj['content'] if c.get('type') == 'text')
    if protocol == 'responses':
        if isinstance(obj.get('output_text'), str):
            return obj['output_text']
        return ''.join(part['text'] for item in obj['output'] if item.get('type') == 'message'
                       for part in item.get('content', []) if part.get('type') == 'output_text')
    msg = obj['choices'][0]['message']
    value = msg.get('content')
    if isinstance(value, str):
        return value
    if isinstance(value, list):
        return ''.join(t['text'] for t in value if t.get('type') in {'text', 'output_text'})
    return ''  # refusal/non-text response = invalid answer; not a second solver attempt


def error_text(response):
    try:
        obj = response.json()
        err = obj.get('error', obj)
        return (str(err.get('message', '')) + ' ' + str(err.get('code', ''))).lower() if isinstance(err, dict) else ''
    except (ValueError, AttributeError, TypeError):
        return ''


def compatible_fail(response, proto):
    detail = error_text(response)
    if any(x in detail for x in ('model not found', 'model_not_found', 'invalid api key', 'insufficient_quota')):
        return False
    if response.status_code in {404, 405, 501}:
        return True
    if response.status_code == 400:
        return (any(x in detail for x in ('unsupported endpoint', 'unknown endpoint', 'invalid endpoint',
                                         'endpoint is not supported', 'route not found', 'unrecognized request url'))
                or (proto != 'chat' and proto in detail and any(x in detail for x in
                    ('api is not supported', 'endpoint is unsupported', 'not supported by this endpoint',
                     'not supported in the responses api', 'not supported in responses'))))
    return False


class Client:
    def __init__(self, base_url, model, key, *, transport=None, pause=time.sleep):
        self.spec = detect(base_url, model)
        self.model = model
        self.key = key
        self.pause = pause
        self.http = httpx.Client(timeout=httpx.Timeout(150, connect=20), follow_redirects=False, transport=transport)
        self.selected = None
        self.choose_lock = threading.Lock()

    def close(self):
        self.http.close()

    def _call(self, protocol, system, parts, max_tokens):
        if protocol == 'messages':
            headers = {'x-api-key': self.key, 'anthropic-version': '2023-06-01'}
        else:
            headers = {'Authorization': 'Bearer ' + self.key}
        url = self.spec.root + SUFFIXES[protocol]
        last = None
        for retry in range(4):
            body = packet(protocol, self.model, system, parts, max_tokens, self.spec.official_openai)
            try:
                response = self.http.post(url, headers=headers, json=body)
                if protocol == 'chat' and response.status_code == 400:
                    detail = error_text(response)
                    old = 'max_completion_tokens' if 'max_completion_tokens' in body else 'max_tokens'
                    if old in detail and any(x in detail for x in ('unsupported', 'use ', 'unrecognized')):
                        val = body.pop(old)
                        body['max_tokens' if old == 'max_completion_tokens' else 'max_completion_tokens'] = val
                        response = self.http.post(url, headers=headers, json=body)
                if response.status_code in TRANSIENT:
                    last = f'HTTP {response.status_code} ({protocol})'
                elif not response.is_success:
                    raise RequestError(f'HTTP {response.status_code} ({protocol}); check URL, model or endpoint capabilities',
                                       switch=compatible_fail(response, protocol))
                else:
                    try:
                        obj = response.json()
                        answer = read_answer(protocol, obj)
                    except (KeyError, IndexError, ValueError, TypeError, AttributeError):
                        raise RequestError('Unrecognized successful API response (' + protocol + ')', switch=True) from None
                    return {'text': answer, 'reported_model': obj.get('model'), 'protocol': protocol,
                            'finish_reason': obj.get('status') or obj.get('stop_reason') or
                            (obj.get('choices') or [{}])[0].get('finish_reason')}
            except httpx.TransportError as exc:
                last = type(exc).__name__ + ' (' + protocol + ')'
            if retry < 3:
                self.pause(2 ** retry)
        raise RequestError(last or 'Request exhausted transport retries')

    def complete(self, system, parts, max_tokens=4096):
        if self.selected is not None:
            return self._call(self.selected, system, parts, max_tokens)
        # Discovery runs once per API/role. Other threads only wait for negotiation,
        # not for each response after the protocol has been determined.
        with self.choose_lock:
            chosen = self.selected
            if chosen is None:
                for i, proto in enumerate(self.spec.protocols):
                    try:
                        result = self._call(proto, system, parts, max_tokens)
                    except RequestError as exc:
                        if exc.switch and i + 1 < len(self.spec.protocols):
                            continue
                        raise
                    self.selected = proto
                    return result
        return self._call(chosen, system, parts, max_tokens)
