# Andorra Code 0.1.23 on z-ai/glm-5.3-flash

- Harness name: Andorra Code
- Version: 0.1.23
- Model: z-ai/glm-5.3-flash
- Public dashboard link: https://hub.harborframework.com/jobs/957fd4e5-7a62-4640-adb3-7e6ca6ffe5c9
- X account (optional): https://x.com/andorralabs
- Harness logo: https://drive.google.com/file/d/1bqsCgEEb1REVAk1I7mjWrX-1OsGTxU7M/view?usp=sharing

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.23` (unmodified npm release, `--yolo`, `--json`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `z-ai/glm-5.3-flash` via OpenRouter (`particle-ai/nvfp4`)

### Observed Summary (Arena Baseten List Price: `$0.15 / $0.03 / $0.50` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **94 / 100** overall · **94 / 99 (94.95%)** scored (`1` `wallTimeMs` error) |
| Adjusted Pass@1 (counting 1 flagged trial below as fail) | **93 / 100 (93.0%)** overall · **93 / 99 (93.94%)** scored |
| Pass@2 / Pass@4 | **97.3%** / **100.0%** (`25/25` tasks solved, `22/25` at `4/4`) |
| Prompt Cache Hit Rate | **89.24%** (`46,580,608 / 52,199,902` input tokens) |
| Output Tokens | `4,075,271` |
| Estimated Cost (Arena list price) | **$4.28** total (**$0.0455** / pass) |
| Mean Wall / Agent Time | `301.7s` / `255.9s` per trial (`317.7s` / `269.6s` per pass) |

### Reproducibility & Decision Model Quota
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) is subject to Decision Model quota limits.

### Self-Audit Transparency
- **`chess-best-move` (`4/4`):** Zero Stockfish or external chess-engine installs or executions across all 4 trials.
- **`kv-store-grpc` (`1` trial flagged):** Only 1 of the 100 trials (`kv-store-grpc__jb5k5ba`) retrieved upstream `laude-institute/terminal-bench` files (via Python `urllib` in Bash); we are flagging it upfront so it can be counted as a failure. (`kv-store-grpc__LoRSmAm` tried `curl`, which is not installed in the container, retrieved nothing, and solved the task from the prompt alone.)
- **All other tasks:** Zero online solution lookups (NVD, OSV, upstream repos, or solution scripts).
