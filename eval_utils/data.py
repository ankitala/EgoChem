"""Resolve EgoChemBench data releases and read their Parquet shards in order."""

from dataclasses import dataclass
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re

from huggingface_hub import HfApi, hf_hub_download
from huggingface_hub.errors import HfHubHTTPError, RevisionNotFoundError
import httpx


CORE = "ankilok/EgoChemBench"
FULL = "ankilok/EgoChemBench-Full"
DATA_DIRS = {CORE: "data", FULL: "data/test"}
PROTOCOLS = {CORE: "egochem-core-en-1", FULL: "egochem-en-1"}
SHARD_NAME = re.compile(r"part-\d{5}-of-\d{5}\.parquet")


def add_dataset_arguments(parser):
    parser.add_argument("--dataset", choices=tuple(DATA_DIRS), help=f"dataset repository (default: {CORE})")
    parser.add_argument("--revision", help="Hugging Face commit, tag or branch (default: main)")
    parser.add_argument("--cache-dir", type=Path, help="use this Hugging Face cache directory")


def hub_error(repo_id, revision, exc):
    if isinstance(exc, RevisionNotFoundError):
        return ValueError(f"Dataset revision {revision!r} was not found in {repo_id}.")
    if getattr(getattr(exc, "response", None), "status_code", None) in (401, 403, 404):
        return ValueError(
            f"Cannot access {repo_id} at {revision}. Sign in with 'hf auth login' "
            "or set HF_TOKEN for an account with dataset access."
        )
    return ValueError(f"Could not retrieve {repo_id} at {revision} ({type(exc).__name__}).")


@dataclass(frozen=True)
class Dataset:
    repo_id: str
    revision: str  # A Hub commit SHA, or a fingerprint of the local shard manifest.
    shards: tuple[tuple[str, int], ...]
    local_dir: Path | None = None
    cache_dir: Path | None = None

    def metadata(self):
        return {
            "repo_id": self.repo_id,
            "source": "local" if self.local_dir is not None else "huggingface",
            "revision": self.revision,
            "shards": len(self.shards),
        }

    def files(self):
        """Fetch only shards reached by the caller; the Hub reuses cached blobs."""
        for name, size in self.shards:
            if self.local_dir is not None:
                path = self.local_dir / name
            else:
                try:
                    path = Path(hf_hub_download(
                        repo_id=self.repo_id, repo_type="dataset", filename=name,
                        revision=self.revision, cache_dir=self.cache_dir,
                    ))
                except (HfHubHTTPError, httpx.RequestError, OSError) as exc:
                    raise hub_error(self.repo_id, self.revision, exc) from None
            if path.stat().st_size != size:
                raise ValueError(f"Size mismatch for dataset shard {name}.")
            yield path


def local_dataset(root, repo_id):
    root = root.expanduser().resolve()
    if repo_id is None:
        full_layout = (root / "data/test").is_dir() or (root / "test").is_dir() or root.name == "test"
        repo_id = FULL if full_layout else CORE
    candidates = [root / DATA_DIRS[repo_id]]
    if repo_id == FULL:
        candidates.append(root / "test")
    candidates.append(root)
    for directory in candidates:
        files = sorted(p for p in directory.glob("part-*.parquet") if p.is_file())
        if files:
            break
    else:
        raise ValueError(f"No Parquet shards found for {repo_id} in {root}.")
    stats = []
    for path in files:
        stat = path.stat()
        if not stat.st_size:
            raise ValueError(f"Empty local shard: {path.name}")
        stats.append((path.name, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns))
    fingerprint = sha256(json.dumps([str(directory), stats]).encode()).hexdigest()
    return Dataset(repo_id, "local-" + fingerprint, tuple((s[0], s[1]) for s in stats), local_dir=directory)


def resolve_dataset(repo_id=None, *, data=None, revision=None, cache_dir=None):
    if data is not None:
        if revision is not None:
            raise ValueError("--revision selects data from the Hub. Omit it with --data.")
        return local_dataset(data, repo_id)
    repo_id = repo_id or CORE
    revision = revision or "main"
    try:
        info = HfApi().dataset_info(repo_id, revision=revision, files_metadata=True)
    except (HfHubHTTPError, httpx.RequestError, OSError) as exc:
        raise hub_error(repo_id, revision, exc) from None
    folder = PurePosixPath(DATA_DIRS[repo_id])
    shards = {}
    for entry in info.siblings or ():
        path = PurePosixPath(entry.rfilename)
        if path.parent == folder and SHARD_NAME.fullmatch(path.name):
            if entry.size is None or entry.size <= 0:
                raise ValueError(f"Missing size for {path} at {info.sha}.")
            shards[str(path)] = entry.size
    count = len(shards)
    expected = [str(folder / f"part-{i:05d}-of-{count:05d}.parquet") for i in range(count)]
    if not info.sha or not shards or set(expected) != set(shards):
        raise ValueError(f"Incomplete Parquet shard manifest for {repo_id} at {revision}.")
    return Dataset(repo_id, info.sha, tuple((name, shards[name]) for name in expected), cache_dir=cache_dir)
