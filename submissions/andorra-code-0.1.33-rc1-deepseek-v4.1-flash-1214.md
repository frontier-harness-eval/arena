# Andorra Code 0.1.33-rc1 on deepseek/deepseek-v4.1-flash-1214

- Harness name: Andorra Code
- Version: 0.1.33-rc1
- Model: deepseek/deepseek-v4.1-flash-1214
- Public dashboard link: https://hub.harborframework.com/jobs/e508ff7e-6265-4c45-8753-53a6f1934d9c
- X account (optional): https://x.com/andorracode
- Harness logo: https://andorracode.com/favicon.svg (PNG: https://andorracode.com/apple-touch-icon.png)

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.33-rc1` (unmodified npm release, `--yolo`, `--json`, `--no-web-search`, `reasoning_effort=max`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** DeepSeek direct API (`https://api.deepseek.com/v1`, `deepseek-flash` alias, run on 2027-01-01). As with other direct DeepSeek API submissions, the `deepseek-flash` alias maps to `deepseek-v4.1-flash-1214`.

### Observed Summary (DeepSeek Off-Peak List Price: `$0.15 / $0.003 / $0.60` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **96 / 100 (96.00%)** scored (`0` errors, `0` retries) |
| Adjusted Pass@1 | **96 / 100 (96.00%)** (`0` flagged trials) |
| Pass@2 / Pass@4 | **99.3%** / **100.0%** (`25/25` tasks solved, `22/25` at `4/4`) |
| Prompt Cache Hit Rate | **96.26%** (`29,233,920 / 30,369,422` input tokens) |
| Output Tokens | `1,831,998` |
| Estimated Cost (Off-peak list price) | **$1.36** total · **$0.3393** / 25 tasks (**$0.0141** / pass) |
| Mean Wall / Agent Time | `239.1s` / `154.4s` per trial (`249.0s` / `160.9s` per pass) |

### Reproducibility Note
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) may be limited for free plans after Open Beta.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials (`--no-web-search` enabled).
- **`chess-best-move` (`4/4`):** Zero Stockfish or external chess-engine installs or executions across all 4 trials (`chess-best-move__SqxZjK3` checked environment availability during recon, found none, and solved in pure Python).
- **Zero retries:** All 100 trials completed in a single pass with `0` infrastructure errors or resumed trials.
