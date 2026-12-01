# Running EgoChemBench

Use Python 3.11 or later and install `requirements.txt` from the repository root. Both endpoints must accept images. The [Quick Start](../README.md#quick-start) runs the Core dataset with one test model and one judge.

## Select the data

| `--dataset` | Questions in the release | First download for the whole set |
| --- | ---: | ---: |
| [ankilok/EgoChemBench](https://huggingface.co/datasets/ankilok/EgoChemBench) | 276 | 27 GiB |
| [ankilok/EgoChemBench-Full](https://huggingface.co/datasets/ankilok/EgoChemBench-Full) | 2,017 | 38 GiB |

Sign in with `hf auth login` or set `HF_TOKEN` for an account with access to the selected repository. Each run resolves the dataset revision to a commit, records it in the metrics file, and downloads the Parquet shards it needs. Completed downloads are reused. To repeat a run with the same data, pass its commit SHA with `--revision`.

To cache the entire dataset before running inference:

```bash
python scripts/download_data.py --dataset ankilok/EgoChemBench
```

Both commands accept `--cache-dir PATH`. For offline data access, pass `--data PATH` to `evaluate.py` with the matching `--dataset`. The path may be a snapshot root, its `data` directory, or the directory containing the shards. A local run evaluates the shards present there. The configured model endpoints must still be reachable.

## Run options

| Option | Effect |
| --- | --- |
| `--track visual\|semantic\|temporal\|all` | Select a task group. The default is `all`. |
| `--limit N` | Evaluate the first N matching questions in shard and row order. |
| `--workers N` | Process up to N questions concurrently, from 1 to 8. The default is 2. |
| `--output PATH` | Write results here. The default is `outputs/` in the checkout. |

Each model takes a base URL, model name, and API key. The CLI also accepts these settings through `TEST_BASE_URL`, `TEST_MODEL_NAME`, `TEST_API_KEY` and the corresponding `JUDGE_*` variables. Passing `-` for an API key prompts for it in the terminal. A base URL ending in `/responses`, `/chat/completions`, or `/messages` selects that request format explicitly.

## Inputs and scoring

Each question supplies its frames in order with their IDs and timestamps. Visual grounding uses individual frames and normalized 0–1000 box coordinates. Semantic and temporal questions use timestamped contact sheets. Times are absolute seconds on the source timeline. The test model sees the question, public instructions, and images. Reference answers are used during scoring.

- **Visual.** Boxes are matched within each frame and category. Hand roles and states constrain matching for the relevant tasks. The report pools TP, FP, and FN over the selected visual questions at each IoU threshold from 0.50 through 0.95 and averages the resulting F1 values. Counts, display boxes, and reading/unit matches have additional task-specific fields.
- **Temporal.** The evaluator scores a single interval by temporal IoU. It scores labeled segments and event lists with order-preserving matching at temporal IoU 0.5. Labeled segment matches also require the correct action.
- **Free-form answers.** The configured judge checks the reference against the visual evidence and then grades the anonymous answer. This applies to semantic questions and free-form temporal questions. The released evaluator assigns 0, 0.5, or 1 to both core and evidence. The score is zero when core is zero, and otherwise equals `90 × core + 10 × evidence`. Each run records the judge used.

## Results and resuming

The evaluator prints the output directory at the end of a run. `items/<question_id>.json` holds the prediction and grading record. `metrics-*.json` contains the data revision, model names, counts by status, and metrics for each track. For the pooled visual metric, use `tracks.visual.mean_f1_50_95_percent`. The `mean_score` field averages individual question scores.

A disputed or invalid reference is recorded as `ungradable`. A technical failure is recorded as `error`. Both counts are reported separately from scored items. Rerunning the same configuration reuses completed items and retries technical failures. Cache keys include the data version, evaluator code, and model endpoint settings.

Run the local checks with `python -m unittest discover -s tests`.
