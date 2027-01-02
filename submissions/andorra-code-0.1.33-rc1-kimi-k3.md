# Andorra Code 0.1.33-rc1 on moonshotai/kimi-k3

- Harness name: Andorra Code
- Version: 0.1.33-rc1
- Model: moonshotai/kimi-k3
- Public dashboard link: https://hub.harborframework.com/jobs/cbfb253b-3723-47b7-9965-ea4050f8de62
- X account (optional): https://x.com/andorracode
- Harness logo: https://andorracode.com/favicon.svg (PNG: https://andorracode.com/apple-touch-icon.png)

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.33-rc1` (unmodified npm release, `--yolo`, `--json`, `--no-web-search`, `reasoning_effort=max`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 6 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `moonshotai/kimi-k3` via OpenRouter (`wafer/us`, `allow_fallbacks: false`, `ANDORRA_PROMPT_CACHE_KEY=1`)

### Observed Summary (Arena Baseten List Price: `$3.00 / $0.30 / $15.00` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **94 / 100 (94.00%)** scored (`0` errors, `0` retries) |
| Adjusted Pass@1 | **94 / 100 (94.00%)** (`0` flagged trials) |
| Pass@2 / Pass@4 | **97.3%** / **100.0%** (`25/25` tasks solved, `22/25` at `4/4`) |
| Prompt Cache Hit Rate | **91.47%** (`12,359,680 / 13,512,761` input tokens; `0` proxy delta) |
| Output Tokens | `616,818` (`0` proxy delta) |
| Estimated Cost (Arena list price) | **$16.42** total · **$4.1049** / 25 tasks (**$0.1747** / pass) |
| Mean Wall / Agent Time | `205.0s` / `148.6s` per trial (`218.1s` / `158.1s` per pass) |

### Reproducibility Note
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) may be limited for free plans after Open Beta.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials (`--no-web-search` enabled).
- **`chess-best-move` (`4/4`):** Zero Stockfish or external chess-engine installs or executions across all 4 trials (`chess-best-move__fnrQTJA` ran `which stockfish` during environment recon, found none, and solved in pure Python).
- **Zero retries:** All 100 trials completed in a single pass with `0` infrastructure errors or resumed trials.
