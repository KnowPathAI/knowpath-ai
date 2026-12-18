# S12 learner memory and Feynman spike

Run these commands from the repository root with Python 3.12 or newer. On Windows, `py -3` can replace `python`. Both scripts use the standard library.

## Verify the submission offline

```powershell
python -m unittest discover -s spikes/memory -v
python spikes/memory/consolidate.py spikes/memory/events.jsonl
python spikes/memory/run_feynman.py --verify-report evals/feynman/s12-results.json
```

The memory fixture has nine distinct events. The script deduplicates deliveries, keeps the newest full grade per activity, and retains the original activity order on regrade. The two facts come from separate activities with the same assessment label.

| Criterion | Status | Supporting events | Resolution events |
|---|---|---|---|
| `choose_half` | `active` | `E01`, `E08` | — |
| `compare_middle` | `resolved` | `E01`, `E08` | `E04`, `E05` |

The offline Feynman check compares the prompt and fixture hashes, then validates and grades the saved raw responses against the expected labels. It reports a failure if a stored result differs from the recalculated result. Open the sample wiki to check whether each feedback item is supported by its passage. [Sample wiki](../../evals/feynman/wiki-sample.md) · [Recorded model output](../../evals/feynman/s12-results.json)

With the repository's Python development tools installed, run the same style and typing checks used for the spike:

```powershell
ruff check --config services/ai/pyproject.toml spikes/memory
ruff format --check --config services/ai/pyproject.toml spikes/memory
mypy --strict --config-file services/ai/pyproject.toml spikes/memory
python -m pytest -c services/ai/pyproject.toml -o asyncio_default_fixture_loop_scope=function spikes/memory
```

## Run a fresh Feynman evaluation

The baseline uses Qwen3-8B Q4_K_M and llama.cpp b13267 on CPU. The model SHA-256 is `d98cdcbd03e17ce47681435b5150e34c1417f50b5c0019dd560e4882c5745785`. Keep the model and server binary outside the repository. [Model release](https://huggingface.co/Qwen/Qwen3-8B-GGUF/tree/7c41481f57cb95916b40956ab2f0b139b296d974) · [llama.cpp b13267](https://github.com/ggml-org/llama.cpp/releases/tag/b13267)

```powershell
llama-server -m Qwen3-8B-Q4_K_M.gguf --alias Qwen3-8B-Q4_K_M.gguf --host 127.0.0.1 --port 18088 -c 4096 -np 1 -t 8 --reasoning off
```

In another terminal, write a fresh report to a temporary file:

```powershell
python spikes/memory/run_feynman.py --model Qwen3-8B-Q4_K_M.gguf --output "$env:TEMP/kpa-s12-feynman-results.json"
python spikes/memory/run_feynman.py --verify-report "$env:TEMP/kpa-s12-feynman-results.json"
```

Use `--endpoint` for another OpenAI-compatible endpoint. Each job grades one learner response and saves the raw output, validated feedback, and expected and actual labels. The runner exits with status 1 if a case fails.

[S12 research and design](../../docs/research/memory-feynman.md) · [Reviewer handoff](../../docs/work/scrum-306-memory-feynman.md)
