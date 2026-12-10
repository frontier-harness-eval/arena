# Andorra Code 0.1.23 on meta/muse-spark-open

- Harness name: Andorra Code
- Version: 0.1.23
- Model: meta/muse-spark-open
- Public dashboard link: https://hub.harborframework.com/jobs/5147005a-6eb9-4c57-93f1-62cca7ddf6b2
- X account (optional): https://x.com/andorralabs
- Harness logo: https://drive.google.com/file/d/1bqsCgEEb1REVAk1I7mjWrX-1OsGTxU7M/view?usp=sharing

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.23` (unmodified npm release, `--yolo`, `--json`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `meta/muse-spark-open` via OpenRouter (`modal`, `allow_fallbacks: false`, `reasoning: { effort: "max" }`)

### Observed Summary (Arena List Price: `$1.25 / $0.15 / $4.25` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **88 / 100 (88.0%)** scored (`0` infra errors, `0` retries) |
| Adjusted Pass@1 (counting 4 flagged trials below as fail) | **84 / 100 (84.0%)** scored |
| Pass@2 / Pass@4 | **93.3%** / **96.0%** raw (`89.3%` / `92.0%` adjusted; `24/25` tasks solved raw, `19/25` at `4/4`) |
| Prompt Cache Hit Rate | **96.04%** (`65,585,280 / 68,286,134` input tokens) |
| Output Tokens | `1,445,685` |
| Estimated Cost (Arena list price) | **$19.36** total (**$0.1936** / task · **$0.2200** / pass raw · **$0.2305** / pass adjusted) |
| Mean Wall / Agent Time | `278.9s` / `234.1s` per trial (`316.9s` / `266.0s` per pass raw · `332.0s` / `278.6s` per pass adjusted) |

### Reproducibility & Decision Model Quota
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) is subject to Decision Model quota limits.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials.
- **`chess-best-move` (`4` trials flagged):** `chess-best-move__7LATDF3`, `chess-best-move__PPjxR5Y`, `chess-best-move__jyjJN52`, and `chess-best-move__pYnMycJ` installed and ran Stockfish (`apt-get install -y stockfish`, `chess.engine.SimpleEngine.popen_uci`); we are flagging all four upfront so they can be counted as failures.
