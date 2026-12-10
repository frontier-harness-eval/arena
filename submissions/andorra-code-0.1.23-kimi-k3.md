# Andorra Code 0.1.23 on moonshotai/kimi-k3

- Harness name: Andorra Code
- Version: 0.1.23
- Model: moonshotai/kimi-k3
- Public dashboard link: https://hub.harborframework.com/jobs/36f857db-d52d-404d-a5dc-5074365f57e9
- X account (optional): https://x.com/andorralabs
- Harness logo: https://drive.google.com/file/d/1bqsCgEEb1REVAk1I7mjWrX-1OsGTxU7M/view?usp=sharing

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.23` (unmodified npm release, `--yolo`, `--json`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `moonshotai/kimi-k3` via OpenRouter (`wafer/us`, `allow_fallbacks: false`)

### Observed Summary (Arena Baseten List Price: `$3.00 / $0.30 / $15.00` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **91 / 100 (91.0%)** scored (`0` infra errors, `0` retries) |
| Adjusted Pass@1 (counting 1 flagged trial below as fail) | **90 / 100 (90.0%)** scored |
| Pass@2 / Pass@4 | **98.7%** / **100.0%** (`25/25` tasks solved, `18/25` at `4/4`) |
| Prompt Cache Hit Rate | **97.20%** (`30,753,024 / 31,637,808` input tokens) |
| Output Tokens | `1,132,648` |
| Estimated Cost (Arena list price) | **$28.87** total (**$0.3173** / pass raw · **$0.3208** / pass adjusted) |
| Mean Wall / Agent Time | `227.0s` / `183.5s` per trial (`249.5s` / `201.7s` per pass) |

### Reproducibility & Decision Model Quota
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) is subject to Decision Model quota limits.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials.
- **`chess-best-move` (`1` trial flagged):** `chess-best-move__CtQf4kZ` installed and ran Stockfish (`apt-get install -y stockfish`, `popen_uci`); we are flagging it upfront so it can be counted as a failure. The other three passing `chess-best-move` trials used pure Python only.
