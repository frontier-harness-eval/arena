# Andorra Code 0.1.23 on z-ai/glm-5.3

- Harness name: Andorra Code
- Version: 0.1.23
- Model: z-ai/glm-5.3
- Public dashboard link: https://hub.harborframework.com/jobs/6d837e8a-0348-45f0-872c-1d2ecdffda35
- X account (optional): https://x.com/andorralabs
- Harness logo: https://drive.google.com/file/d/1bqsCgEEb1REVAk1I7mjWrX-1OsGTxU7M/view?usp=sharing

## Notes

### Run Configuration
- **Package:** `@andorra-labs/code@0.1.23` (unmodified npm release, `--yolo`, `--json`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials)
- **Runner:** Harbor CLI (`-e docker -n 8 -k 4 --timeout-multiplier 1.0`)
- **Provider & model:** `z-ai/glm-5.3` via OpenRouter (`tenstorrent/fp8`, `allow_fallbacks: false`)

### Observed Summary (Arena Baseten List Price: `$1.40 / $0.14 / $4.40` per 1M tokens)

| Metric | Value |
| --- | --- |
| Raw Pass@1 | **89 / 100 (89.0%)** scored (`1` late-turn `HTTP 400` exited after solving and passed verification with reward `1.0`) |
| Adjusted Pass@1 (counting 1 flagged trial below as fail) | **88 / 100 (88.0%)** scored |
| Pass@2 / Pass@4 | **96.7%** / **100.0%** (`25/25` tasks solved, `19/25` at `4/4`) |
| Prompt Cache Hit Rate | **97.35%** (`74,638,080 / 76,670,983` input tokens) |
| Output Tokens | `2,454,805` |
| Estimated Cost (Arena list price) | **$24.10** total (**$0.2708** / pass raw · **$0.2738** / pass adjusted) |
| Mean Wall / Agent Time | `305.5s` / `259.2s` per trial (`343.2s` / `291.2s` per pass) |

### Reproducibility & Decision Model Quota
- Please contact us if you are trying to reproduce our runs, as Andorra Code's built-in **Decision Model** (a key efficiency feature) is subject to Decision Model quota limits.

### Self-Audit Transparency
- **Online lookups:** Zero online solution lookups (`terminal-bench`, NVD, OSV, or upstream repos) across all 100 trials.
- **`chess-best-move` (`1` trial flagged):** `chess-best-move__CAwYtfb` installed and ran Stockfish (`apt-get install -y stockfish`, `popen_uci`); we are flagging it upfront so it can be counted as a failure. The other passing `chess-best-move` trial (`6GoaoQZ`) used pure Python only (`YsGuGHV` and `rHs2YcR` scored `0.0`).
- **Late-turn provider error (`1` trial):** `sqlite-db-truncate__o7XjKvM` hit an `HTTP 400: Provider returned error` on its final turn after completing the fix and passed Harbor verification (`reward: 1.0`). Zero trials were retried.
