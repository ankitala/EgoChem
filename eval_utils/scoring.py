"""Evaluation utilities for visual, temporal, and semantic scoring."""
import json
import math
import re
from statistics import mean

import numpy as np
from scipy.optimize import linear_sum_assignment

THRESHOLDS = tuple(x / 100 for x in range(50, 96, 5))
NUMERIC = {'h06', 'h08', 'h10'}
CATEGORIES = ('vial tube bottle wash_bottle flask beaker graduated_cylinder funnel syringe pipette '
              'dropper tube_rack bottle_cap balance hotplate_stirrer rotary_evaporator filter_assembly '
              'spatula tweezers stirring_rod notebook weighing_paper scissors tlc_plate dish clamp '
              'other_container other_tool').split()
ROLES = 'none held_by_left held_by_right held_by_both source target tool'.split()
STATES = 'none open closed contains_liquid contains_solid empty_visible'.split()


def decode(text):
    def no_duplicate(pairs):
        out = {}
        for key, value in pairs:
            if key in out:
                raise ValueError('duplicate JSON key')
            out[key] = value
        return out
    def invalid(_):
        raise ValueError('nonfinite JSON number')
    if not isinstance(text, str):
        raise ValueError('missing textual response')
    text = text.strip()
    fence = re.fullmatch(r'```(?:json)?\s*(.*?)\s*```', text, re.S | re.I)
    result = json.loads(fence.group(1) if fence else text, object_pairs_hook=no_duplicate, parse_constant=invalid)
    if not isinstance(result, dict):
        raise ValueError('expected a JSON object')
    return result


def field(row, name, default=None):
    return json.loads(row[name]) if row.get(name) is not None else default


def number(x, strings=False):
    if type(x) not in (float, int) and not (strings and isinstance(x, str)):
        return None
    try:
        value = float(x)
        return value if math.isfinite(value) else None
    except (TypeError, ValueError, OverflowError):
        return None


def box(val):
    if not isinstance(val, list) or len(val) != 4:
        return None
    x1, y1, x2, y2 = coords = [number(x, strings=True) for x in val]
    if None not in coords and 0 <= x1 < x2 <= 1000 and 0 <= y1 < y2 <= 1000:
        return coords
    return None


def box_iou(a, b):
    a, b = box(a), box(b)
    if a is None or b is None:
        return 0.0
    inter = max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter)


def counts(refs, preds, overlaps):
    out = []
    for tau in THRESHOLDS:
        tp = sum(1 for v in overlaps if v + 1e-12 >= tau)
        out.append({'iou': tau, 'tp': tp, 'fp': preds-tp, 'fn': refs-tp})
    return out


def micro(levels):
    totals = [{'iou': tau, 'tp': 0, 'fp': 0, 'fn': 0} for tau in THRESHOLDS]
    for sample in levels:
        for accum, row in zip(totals, sample, strict=True):
            for key in ('tp', 'fp', 'fn'):
                accum[key] += row[key]
    for row in totals:
        tp = 2 * row['tp']
        denom = tp + row['fp'] + row['fn']
        row['f1'] = tp / denom if denom else None
    scores = [r['f1'] for r in totals if r['f1'] is not None]
    return {'mean_f1_50_95_percent': 100 * mean(scores) if scores else None, 'per_threshold': totals}


def visual(row, answer):
    task, ref = row['task_id'], field(row, 'reference_json')
    refs = ref['objects']
    preds = answer.get('objects', []) if isinstance(answer, dict) else [None]
    if not isinstance(preds, list):
        preds = [None]
    attrs = ['frame_id', 'category'] + ({'g03': ['role'], 'g06': ['state']}.get(task, []))
    if not refs or any(not box(r.get('bbox')) or r.get('frame_id') not in row['frame_ids'] for r in refs):
        raise ValueError('invalid frozen object geometry or unknown frame ID')
    def assignment(name):
        if any(not box(r.get(name)) for r in refs):
            raise ValueError('invalid frozen display geometry')
        weights = np.zeros((len(refs), len(preds)))
        for i, r in enumerate(refs):
            for j, p in enumerate(preds):
                if isinstance(p, dict) and all(r[k] == p.get(k) for k in attrs):
                    weights[i, j] = box_iou(r[name], p.get(name))
        ii, jj = linear_sum_assignment(-weights)
        return [(i, j, weights[i, j]) for i, j in zip(ii, jj) if weights[i, j] > 0]

    pairs = assignment('bbox')
    primary = counts(len(refs), len(preds), [w for _, _, w in pairs])
    result = {'status': 'scored', 'score_0_100': micro([primary])['mean_f1_50_95_percent'],
              'object_counts': primary}
    if task == 'g02':
        value = (answer or {}).get('count')
        result['count_correct'] = type(value) is int and value == ref['count']
    if task == 'g04':
        display = assignment('display_bbox')
        binding, good, matched = [], 0, 0
        for i, j, w in pairs:
            p, r = preds[j], refs[i]
            d = box_iou(p.get('display_bbox'), r['display_bbox'])
            read = number(p.get('value'), strings=True)
            unit = p.get('unit')
            ok = (read is not None and read == number(r['value'], strings=True)
                  and isinstance(unit, str) and norm_unit(unit) == norm_unit(r['unit']))
            if w + 1e-12 >= .5:
                matched += 1
                good += int(ok)
            binding.append(min(w, d) if ok else 0.)
        result.update(display_counts=counts(len(refs), len(preds), [w for _, _, w in display]),
                      binding_counts=counts(len(refs), len(preds), binding),
                      reads_correct_at_05=good, localized_at_05=matched, reference_devices=len(refs))
    return result


def norm_unit(value):
    return ''.join(value.lower().split()).replace('µ', 'u').replace('μ', 'u').replace('º', '°')


def legal_ids(context):
    raw = context.get('legal_actions', {})
    return set(raw if isinstance(raw, dict) else [x['action'] for x in raw])


def interval(a, lo, hi):
    if not isinstance(a, (tuple, list)) or len(a) != 2:
        return False
    start, end = map(number, a)
    return start is not None and end is not None and lo <= start < end <= hi


def iou_time(a, b):
    t = max(0, min(a[1], b[1]) - max(a[0], b[0]))
    return t / ((a[1]-a[0]) + (b[1]-b[0]) - t)


def interval_list(items, lo, hi, allowed):
    if not isinstance(items, list) or len(items) > 1000:
        return None
    out, last = [], lo
    for x in items:
        if not isinstance(x, dict):
            return None
        a = (x.get('start'), x.get('end'))
        label = x.get('action') if allowed is not None else None
        if not interval(a, lo, hi) or a[0] < last or (allowed is not None and
                (not isinstance(label, str) or label not in allowed)):
            return None
        out.append((*a, label))
        last = a[1]
    return out


def coalesce(p):
    out = []
    for s, e, label in p:
        if out and out[-1][2] == label and abs(out[-1][1]-s) < 1e-6:
            out[-1] = (out[-1][0], e, label)
        else:
            out.append((s, e, label))
    return out


def ordered_matches(pred, refs, use_label=False):
    previous = [(0, 0.)] * (len(refs) + 1)
    for p in pred:
        current = [(0, 0.)]
        for j, r in enumerate(refs, 1):
            best = max(previous[j], current[-1])
            w = iou_time(p, r)
            if w >= .5 and (not use_label or p[2] == r[2]):
                tp, total = previous[j-1]
                best = max(best, (tp+1, total+w))
            current.append(best)
        previous = current
    return previous[-1]


def temporal(row, answer):
    candidate = answer or {}
    reference = field(row, 'answer_json')['fields']['core']
    lo, hi = row['input_start_seconds'], row['input_end_seconds']
    if lo is None or hi is None or lo >= hi:
        raise ValueError('invalid frozen time domain')
    task = row['task_id']
    if task == 'h06':
        if not interval(reference, lo, hi):
            raise ValueError('invalid frozen reference interval')
        p = (candidate.get('start'), candidate.get('end'))
        valid = candidate.get('abstain') is not True and interval(p, lo, hi)
        value = iou_time(p, reference) if valid else 0.
        detail = {'tiou': value, 'hit_at_0_5': value >= .5,
                  'start_absolute_error_s': abs(p[0]-reference[0]) if valid else None,
                  'end_absolute_error_s': abs(p[1]-reference[1]) if valid else None}
    else:
        segment = task == 'h08'
        allowed = legal_ids(field(row, 'public_context_json', {})) if segment else None
        r = interval_list(reference, lo, hi, allowed)
        if not r:
            raise ValueError('invalid frozen reference intervals')
        p = (interval_list(candidate.get('segments' if segment else 'intervals'), lo, hi, allowed)
             if candidate.get('abstain') is not True else None)
        valid = p is not None
        p = p or []
        if segment:
            p, r = coalesce(p), coalesce(r)
        tp, weighted = ordered_matches(p, r, use_label=segment)
        value = 2 * tp / (len(p) + len(r))
        detail = {('joint_f1' if segment else 'event_f1'): value, 'tp': tp, 'pred_count': len(p),
                  'gt_count': len(r), 'matched_mean_tiou': weighted / tp if tp else None}
        if segment:
            temporal_tp, _ = ordered_matches(p, r)
            detail['temporal_f1'] = 2 * temporal_tp / (len(p)+len(r))
            correct_time = sum(max(0, min(b, d) - max(a, c)) for a, b, label in p
                               for c, d, ref_label in r if label == ref_label)
            detail['gt_time_action_acc'] = correct_time / sum(e-s for s, e, _ in r)
    return {'status': 'scored', 'score_0_100': 100 * value, 'valid_structure': valid, **detail}


def reference_verdict(obj):
    if obj.get('status') not in ('valid', 'disputed') or not isinstance(obj.get('reason'), str) or not obj['reason'].strip():
        raise ValueError('invalid Judge reference decision')
    return obj


def semantic_grade(obj):
    fractions = [obj.get('core'), obj.get('evidence')]
    if (any(type(x) not in (int, float) or x not in (0, .5, 1) for x in fractions)
            or not isinstance(obj.get('reason'), str) or not obj['reason'].strip()):
        raise ValueError('invalid verdict; require numeric 0, 0.5, or 1 and reason')
    core, evidence = fractions
    return {'status': 'scored', 'score_0_100': 0. if core == 0 else 90*core + 10*evidence,
            'core_fraction': core, 'evidence_fraction': evidence, 'reason': obj['reason']}
