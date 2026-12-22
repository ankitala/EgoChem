# EgoChem: Egocentric Video Dataset and Benchmark for Real-World Chemical Experiment Understanding

<p align="center">
  <a href="https://arxiv.org/abs/2612.32243"><img src="https://img.shields.io/badge/Paper-arXiv-B31B1B?style=flat&amp;logo=arxiv&amp;logoColor=white&amp;labelColor=505050" alt="Paper arXiv" /></a>
  <a href="https://huggingface.co/collections/ankilok/egochem"><img src="https://img.shields.io/badge/Hugging_Face-Collection-FFD21E?style=flat&amp;logo=huggingface&amp;logoColor=FFD21E&amp;labelColor=505050" alt="Hugging Face Collection" /></a>
  <a href="https://ankitala.github.io/EgoChem/"><img src="https://img.shields.io/badge/Project-Page-268943?style=flat&amp;logo=githubpages&amp;logoColor=white&amp;labelColor=505050" alt="Project Page" /></a>
</p>

<p align="center">
  <img src="assets/overview.png" width="404" alt="Overview of EgoChem: egocentric data collection, visual annotations, and semantic annotations." />
</p>

## Quick Start

Fill in the model names, API base URLs, and API keys for your test and judge models below, then run the code to evaluate on EgoChemBench.

```bash
(
  export HF_ENDPOINT='https://huggingface.co'
  git clone https://github.com/ankitala/EgoChem.git &&
  cd EgoChem &&
  python3 -m venv .venv &&
  .venv/bin/python -m pip install -r requirements.txt &&
  (.venv/bin/hf auth whoami >/dev/null 2>&1 ||
   .venv/bin/hf auth login) &&
  .venv/bin/python evaluate.py \
    --dataset ankilok/EgoChemBench \
    --test-base-url 'YOUR_TEST_BASE_URL' \
    --test-model-name 'YOUR_TEST_MODEL_NAME' \
    --test-api-key 'YOUR_TEST_API_KEY' \
    --judge-model-name 'YOUR_JUDGE_MODEL_NAME' \
    --judge-base-url 'YOUR_JUDGE_BASE_URL' \
    --judge-api-key 'YOUR_JUDGE_API_KEY'
)
```

To evaluate the full benchmark, replace `--dataset ankilok/EgoChemBench` with `--dataset ankilok/EgoChemBench-Full`. Predictions, grading records, and summary metrics are saved to `outputs/`.

## Main Results

### Benchmark Overall

<p align="center">
  <a href="assets/benchmark-results.png">
    <img src="assets/benchmark-results.png" width="100%" alt="EgoChemBench results for 11 models across all 14 task types, grouped into Semantic, Spatial, and Temporal tasks, with Overall scores. Bold marks column maxima." />
  </a>
</p>

Results of 11 MLLMs across 14 task types. Semantic scores average two judges; Overall macro-averages the three groups. Bold marks column maxima.

### Ablation Study

<p align="center">
  <img src="assets/ablation.png" width="404" alt="EgoChemAgent component ablations." />
</p>

Component ablations of EgoChemAgent, showing the effects of video preprocessing, domain skills and tools, hierarchical annotation, and quality control.

### Comparison with Baselines

<p align="center">
  <img src="assets/comparison.png" width="404" alt="Comparison of EgoChemAgent with direct prompting and agent baselines." />
</p>

Comparison of EgoChemAgent with direct prompting and agent baselines across phase accuracy, temporal F1, action accuracy, caption score, and overall performance.

### Do Models Use Video or Prior Knowledge?

<p align="center">
  <img src="assets/analysis-visual-input.png" width="404" alt="Model performance under four visual-input conditions." />
</p>

Model scores with the full video, an unrelated video from the same experimental phase, a single frame, or text-only input.

### Can Models Detect Missing Evidence?

<p align="center">
  <img src="assets/analysis-missing-evidence.png" width="372" alt="Recognition of insufficient evidence with only the beginning or ending of a video." />
</p>

Recognition of insufficient visual evidence when only the beginning (Start Only) or the end (End Only) of a video is provided.

### More Frames or Higher Resolution?

<p align="center">
  <img src="assets/analysis-frame-rate-resolution.png" width="404" alt="Effects of increasing frame rate and image resolution on model scores." />
</p>

Changes in model scores when increasing frame rate or image resolution.

### Performance–Cost Analysis

<p align="center">
  <img src="assets/performance-cost.png" width="404" alt="Overall EgoChemBench scores and inference costs of 11 MLLMs, with the Pareto frontier highlighted." />
</p>

Overall scores and inference costs of 11 MLLMs on EgoChemBench, with the Pareto frontier highlighted.

## Citation

```bibtex
@misc{liu2026egochem,
  title         = {{EgoChem}: Egocentric Video Dataset and Benchmark for
                   Real-World Chemical Experiment Understanding},
  author        = {Yujie Liu and Jingyuan Li and Rui Li and Xiaoyu Yuan and
                   Wei Wang and Zihan Peng and Yijie Dai and Yunsong Zhou and
                   Lei Bai and Wanli Ouyang and Peiyu Zhang and Minting Pan and
                   Dongzhan Zhou},
  year          = {2026},
  eprint        = {2612.32243},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2612.32243}
}
```
