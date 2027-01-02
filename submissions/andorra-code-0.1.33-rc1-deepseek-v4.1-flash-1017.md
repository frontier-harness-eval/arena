# Andorra Code 0.1.33-rc1 on deepseek/deepseek-v4.1-flash-1017

- Harness name: Andorra Code
- Version: 0.1.33-rc1
- Model: deepseek/deepseek-v4.1-flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/fd764536-fd44-4266-bfdc-151650d41106
- X account (optional): https://x.com/andorracode
- Harness logo: https://andorracode.com/favicon.svg (PNG: https://andorracode.com/apple-touch-icon.png)

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.33-rc1` (unmodified npm release, `--yolo`, `--json`, `--no-web-search`, `reasoning_effort=max`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 10 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `deepseek/deepseek-v4.1-flash-1017` via OpenRouter (`wafer/us`, `allow_fallbacks: false`, `ANDORRA_PROMPT_CACHE_KEY=1`)

### Observed Summary (Arena Baseten List Price: `$0.30 / $0.007 / $1.20` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **97 / 100 (97.00%)** scored (`0` errors, `0` retries) |
| Adjusted Pass@1 | **97 / 100 (97.00%)** (`0` flagged trials) |
| Pass@2 / Pass@4 | **99.3%** / **100.0%** (`25/25` tasks solved, `23/25` at `4/4`) |
| Prompt Cache Hit Rate | **96.38%** (`45,560,320 / 47,270,227` input tokens; `0` proxy delta) |
| Output Tokens | `1,808,943` (`0` proxy delta) |
| Estimated Cost (Arena list price) | **$3.00** total · **$0.7507** / 25 tasks (**$0.0310** / pass) |
| Mean Wall / Agent Time | `218.4s` / `164.8s` per trial (`225.2s` / `169.9s` per pass) |

### Reproducibility Note
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) may be limited for free plans after Open Beta.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials (`--no-web-search` enabled).
- **`chess-best-move` (`3/4`):** Zero Stockfish or external chess-engine installs or executions across all 4 trials (`chess-best-move__yc6DNVf` checked environment packages during recon, found no engine, and solved in pure Python).
- **Zero retries:** All 100 trials completed in a single pass with `0` infrastructure errors or resumed trials.
