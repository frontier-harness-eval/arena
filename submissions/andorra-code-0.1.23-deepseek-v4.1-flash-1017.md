# Andorra Code 0.1.23 on deepseek/deepseek-v4.1-flash-1017

- Harness name: Andorra Code
- Version: 0.1.23
- Model: deepseek/deepseek-v4.1-flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/bec938d5-0ced-429f-a887-e53a77542ba6
- X account (optional): https://x.com/andorralabs
- Harness logo: https://drive.google.com/file/d/1bqsCgEEb1REVAk1I7mjWrX-1OsGTxU7M/view?usp=sharing

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.23` (unmodified npm release, `--yolo`, `--json`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** DeepSeek direct API (`https://api.deepseek.com/v1`, `deepseek-flash` alias). As with other direct DeepSeek API submissions, the `deepseek-flash` alias cannot be cryptographically pinned to the `1017` snapshot from the job alone.

### Observed Summary (Arena Baseten List Price: `$0.30 / $0.007 / $1.20` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **92 / 100 (92.00%)** scored (`0` errors) |
| Adjusted Pass@1 (counting 1 flagged trial below as fail) | **91 / 100 (91.00%)** scored |
| Pass@2 / Pass@4 | **97.3%** / **100.0%** (`25/25` tasks solved, `20/25` at `4/4`) |
| Prompt Cache Hit Rate | **98.35%** (`68,032,512 / 69,170,716` input tokens) |
| Output Tokens | `1,938,438` |
| Estimated Cost (Arena list price) | **$3.14** total (**$0.0342** / pass) |
| Mean Wall / Agent Time | `313.1s` / `268.3s` per trial (`340.3s` / `291.7s` per pass) |

### Resumed Infrastructure Errors
- Two trials (`rstan-to-pystan`, `tune-mjcf`) exited early with `infrastructure_error` on transient mid-stream DeepSeek API drops (connection reset / malformed stream with no verifier grade) and were resumed via `harbor jobs resume --filter-error-type NonZeroAgentExitCodeError`.
- Zero graded `0.0` failures or timeouts were retried.

### Reproducibility & Decision Model Quota
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) is subject to Decision Model quota limits.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials.
- **`chess-best-move` (`1` trial flagged):** `chess-best-move__zWhVxbj` installed and ran Stockfish (`apt-get install -y stockfish`, `popen_uci`); we are flagging it upfront so it can be counted as a failure. The other two passing `chess-best-move` trials (`VNBSe2G`, `fj9WpCQ`) used pure Python only (`eMmVVr3` scored `0.0`).
