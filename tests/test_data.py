import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from eval_utils.data import CORE, FULL, resolve_dataset


class HubDataTests(unittest.TestCase):
    def manifest(self, names):
        return SimpleNamespace(sha="dataset-commit", siblings=[
            SimpleNamespace(rfilename=name, size=3) for name in names
        ])

    def test_downloads_in_order_from_resolved_commit_on_demand(self):
        for repo, folder in [(CORE, "data"), (FULL, "data/test")]:
            with self.subTest(repo=repo), tempfile.TemporaryDirectory() as tmp:
                names = [f"{folder}/part-{i:05d}-of-00002.parquet" for i in range(2)]
                cached = Path(tmp) / "shard"
                cached.write_bytes(b"abc")
                with patch("eval_utils.data.HfApi") as api, patch("eval_utils.data.hf_hub_download") as fetch:
                    api.return_value.dataset_info.return_value = self.manifest([
                        names[1], "evaluate.py", "other/part-00000-of-00001.parquet", names[0],
                    ])
                    fetch.return_value = str(cached)
                    release = resolve_dataset(repo, revision="tag", cache_dir=Path(tmp))
                    api.return_value.dataset_info.assert_called_once_with(repo, revision="tag", files_metadata=True)
                    self.assertEqual(release.metadata()["shards"], 2)
                    files = release.files()
                    fetch.assert_not_called()
                    self.assertEqual(next(files), cached)
                    fetch.assert_called_once_with(repo_id=repo, filename=names[0], repo_type="dataset",
                                                  revision="dataset-commit", cache_dir=Path(tmp))
                    self.assertEqual(list(files), [cached])
                    self.assertEqual(fetch.call_args.kwargs["filename"], names[1])

    def test_detects_missing_shard(self):
        with patch("eval_utils.data.HfApi") as api:
            api.return_value.dataset_info.return_value = self.manifest(["data/part-00000-of-00002.parquet"])
            with self.assertRaisesRegex(ValueError, "Incomplete Parquet"):
                resolve_dataset(CORE)

    def test_detects_truncated_download(self):
        with tempfile.TemporaryDirectory() as tmp, patch("eval_utils.data.HfApi") as api:
            api.return_value.dataset_info.return_value = self.manifest(["data/part-00000-of-00001.parquet"])
            truncated = Path(tmp) / "shard"
            truncated.write_bytes(b"x")
            with patch("eval_utils.data.hf_hub_download", return_value=str(truncated)):
                with self.assertRaisesRegex(ValueError, "Size mismatch"):
                    list(resolve_dataset(CORE).files())
