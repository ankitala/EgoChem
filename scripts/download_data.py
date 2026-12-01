#!/usr/bin/env python3
"""Cache an EgoChemBench dataset for subsequent evaluations."""

from argparse import ArgumentParser
from pathlib import Path
import sys

# Allow running this script directly from a source checkout.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from eval_utils.data import add_dataset_arguments, resolve_dataset


def main():
    parser = ArgumentParser(description=__doc__)
    add_dataset_arguments(parser)
    args = parser.parse_args()
    try:
        dataset = resolve_dataset(args.dataset, revision=args.revision, cache_dir=args.cache_dir)
        print(f"{dataset.repo_id} at {dataset.revision}", flush=True)
        for i, path in enumerate(dataset.files(), 1):
            print(f"[{i}/{len(dataset.shards)}] {path}", flush=True)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
