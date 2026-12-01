import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pyarrow as pa
import pyarrow.parquet as pq
from PIL import Image

from eval_utils.data import CORE, FULL, PROTOCOLS


ROOT = Path(__file__).resolve().parents[1]
OBJECT = {"frame_id": "F1", "category": "tube", "bbox": [100, 100, 500, 500], "role": "held_by_left"}


def sample_rows():
    image = io.BytesIO()
    Image.new("RGB", (16, 16), "white").save(image, "PNG")
    common = {
        "frames": [{"bytes": image.getvalue()}], "frame_ids": ["F1"], "frame_timestamps_seconds": [1.0],
        "input_start_seconds": 0.0, "input_end_seconds": 4.0,
        "public_context_json": json.dumps({"search_scope": "full window", "private_note": "hidden"}),
        "answer_json": None, "reference_json": None, "core_facts_json": None, "rubric_json": None,
    }
    return [
        {**common, "question_id": "box", "task_id": "g03", "track": "visual", "question": "Locate the tube.",
         "reference_json": json.dumps({"objects": [OBJECT]})},
        {**common, "question_id": "time", "task_id": "h06", "track": "temporal", "question": "Give the interval.",
         "answer_json": json.dumps({"fields": {"core": [0, 4]}})},
        {**common, "question_id": "text", "task_id": "a01", "track": "semantic", "question": "Describe the scene.",
         "answer_json": json.dumps({"fields": {"core": "private reference"}})},
    ]


class ModelEndpoint(BaseHTTPRequestHandler):
    def do_POST(self):
        packet = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        system, user = packet["messages"]
        first_part = user["content"][0]["text"]
        if system["content"].startswith("Audit"):
            answer = {"status": "valid", "reason": "Matches sample."}
        elif packet["model"] == "test-judge":
            answer = {"core": 0.5, "evidence": 1, "reason": "Partially correct."}
        else:
            prompt = json.loads(first_part)
            self.server.solver_prompts.append(prompt)
            output = prompt["output"]
            if "objects" in output:
                answer = {"objects": [OBJECT]}
            elif "start" in output:
                answer = {"start": 1, "end": 3}
            else:
                answer = {"core": "A description.", "evidence": "Frame F1."}
        self.server.calls += 1
        body = json.dumps({"model": packet["model"], "choices": [
            {"message": {"content": json.dumps(answer)}, "finish_reason": "stop"}
        ]}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


class EvaluateCLITests(unittest.TestCase):
    def test_scoring_grouped_rows_and_resume(self):
        for repo, folder, row_group_size in [(CORE, "data", 1), (FULL, "data/test", 3)]:
            with self.subTest(repo=repo), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                shards = root / folder
                shards.mkdir(parents=True)
                pq.write_table(pa.Table.from_pylist(sample_rows()), shards / "part-00000-of-00001.parquet",
                               row_group_size=row_group_size)
                server = ThreadingHTTPServer(("127.0.0.1", 0), ModelEndpoint)
                server.calls = 0
                server.solver_prompts = []
                thread = threading.Thread(target=server.serve_forever, daemon=True)
                thread.start()
                url = f"http://127.0.0.1:{server.server_port}/v1/chat/completions"
                env = {**os.environ, "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1",
                       "TEST_MODEL_NAME": "test-solver", "JUDGE_MODEL_NAME": "test-judge",
                       "TEST_BASE_URL": url, "JUDGE_BASE_URL": url, "TEST_API_KEY": "local", "JUDGE_API_KEY": "local"}
                command = [sys.executable, str(ROOT / "evaluate.py"), "--data", str(root),
                           "--workers", "1", "--output", str(root / "results")]
                try:
                    for _ in range(2):
                        result = subprocess.run(command, env=env, capture_output=True, text=True, timeout=45)
                        self.assertEqual(result.returncode, 0, result.stderr)
                        self.assertEqual(server.calls, 5)
                finally:
                    server.shutdown()
                    server.server_close()
                    thread.join()
                metrics_file, = (root / "results").glob("*/metrics-all.json")
                report = json.loads(metrics_file.read_text())
                self.assertEqual(report["dataset"]["repo_id"], repo)
                self.assertEqual(report["protocol"], PROTOCOLS[repo])
                self.assertEqual(report["selected"], 3)
                tracks = report["tracks"]
                self.assertEqual(tracks["visual"]["mean_f1_50_95_percent"], 100)
                self.assertEqual(tracks["temporal"]["mean_score"], 50)
                self.assertEqual(tracks["semantic"]["mean_score"], 55)
                self.assertEqual(len(list((metrics_file.parent / "items").glob("*.json"))), 3)
                for prompt in server.solver_prompts:
                    self.assertNotIn("private_note", prompt["public_context"])
                    self.assertNotIn("private reference", json.dumps(prompt))
                    self.assertEqual("search_scope" in prompt["public_context"], repo == FULL)
