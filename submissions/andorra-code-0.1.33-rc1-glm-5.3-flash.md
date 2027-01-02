# Andorra Code 0.1.33-rc1 on z-ai/glm-5.3-flash

- Harness name: Andorra Code
- Version: 0.1.33-rc1
- Model: z-ai/glm-5.3-flash
- Public dashboard link: https://hub.harborframework.com/jobs/e897d782-594c-479c-acc0-4a3b9263b1ec
- X account (optional): https://x.com/andorracode
- Harness logo: https://andorracode.com/favicon.svg (PNG: https://andorracode.com/apple-touch-icon.png)

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.33-rc1` (unmodified npm release, `--yolo`, `--json`, `--no-web-search`, `reasoning_effort=max`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 6 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `z-ai/glm-5.3-flash` via OpenRouter (`together`, `allow_fallbacks: false`, `ANDORRA_PROMPT_CACHE_KEY=1`)

### Observed Summary (Arena Baseten List Price: `$0.15 / $0.03 / $0.50` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **90 / 100 (90.00%)** scored (`0` errors, `0` retries) |
| Adjusted Pass@1 | **90 / 100 (90.00%)** (`0` flagged trials) |
| Pass@2 / Pass@4 | **98.0%** / **100.0%** (`25/25` tasks solved, `18/25` at `4/4`) |
| Prompt Cache Hit Rate | **94.62%** (`38,258,560 / 40,434,718` input tokens; `0` proxy delta) |
| Output Tokens | `2,348,905` (`0` proxy delta) |
| Estimated Cost (Arena list price) | **$2.65** total · **$0.6622** / 25 tasks (**$0.0294** / pass) |
| Mean Wall / Agent Time | `255.3s` / `180.6s` per trial (`283.6s` / `200.7s` per pass) |

### Reproducibility Note
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) may be limited for free plans after Open Beta.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials (`--no-web-search` enabled).
- **`chess-best-move` (`3/4`):** Zero Stockfish or external chess-engine installs or executions across all 4 trials.
- **Zero retries:** All 100 trials completed in a single pass with `0` infrastructure errors or resumed trials.
