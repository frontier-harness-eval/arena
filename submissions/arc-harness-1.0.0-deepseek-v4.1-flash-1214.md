# arc harness 1.0.0 on DeepSeek-V4.1-Flash-1214

- Harness name: arc harness
- Version: 1.0.0
- Model: DeepSeek-V4.1-Flash-1214
- Public dashboard link: https://hub.harborframework.com/jobs/c5e44436-8478-4d6b-bf98-847a3bbd6b75
- Harness logo (optional): https://raw.githubusercontent.com/sabarisv15/arcnave/main/.github/assets/arc-harness-logo.png
- X account (optional):

## Notes

### Run Configuration
- **Repository:** [sabarisv15/arcnave](https://github.com/sabarisv15/arcnave) (`arc harness` `1.0.0` at VM checkout [`bd712f8`](https://github.com/sabarisv15/arcnave/commit/bd712f8); harness files under `harness/` unchanged from tagged [`v1.0.0`](https://github.com/sabarisv15/arcnave/releases/tag/v1.0.0))
- **Version Mapping:** `1.0.0` is the `arc harness` release version (custom `AGENTS.md`, policy config, and 14 bundled skills in `sabarisv15/arcnave`). The Harbor job logs report `arc-harness-v2.7.0` / `2.7.0` because `arc harness 1.0.0` runs on top of the MIT-licensed OpenCode `2.7.0` runtime binary.
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials in a single Harbor job, unmodified task time limits)
- **Runner:** Harbor CLI `0.32.0` (`-e docker`, `-k 4`, `-n 6`, `--timeout-multiplier 1.0`)
- **Provider & Model:** `vercel/deepseek/deepseek-v4.1-flash-1214` (Vercel AI Gateway, fixed `1214` snapshot, run on 2027-01-02 `02:36–04:45 UTC`)
- **Harness Policy:** Built-in web search, browser, MCP, and cross-session history tools denied by harness policy (`harness/config/AGENTS.md` + 14 bundled skills under `harness/skills/`). No task-specific overrides or prompts.

### Observed Summary

| Metric | Value |
| --- | --- |
| Verifier Pass Rate (Pass@1) | **89 / 100 (89.0%)** |
| Self-Audited Adjusted Pass Rate | **87 / 100 (87.0%)** (2 Stockfish passes flagged below) |
| Pass@2 / Pass@4 | **96.7% / 100.0%** (`25/25` tasks solved at least once; `18/25` at `4/4`) |
| Agent Timeouts | **5 / 100 (5.0%)** (`0` non-timeout errors; `1` timed-out pass: `rstan-to-pystan__qMAvNLL`; `0` incomplete token records) |
| Prompt Cache Hit Rate | **96.65%** (`36,489,472` cached / `37,754,631` input tokens; `1,137,430` output tokens) |
| Estimated Cost | **$1.64** reported (Vercel AI Gateway) / **$0.98** at DeepSeek off-peak list price (**$0.0113 / adjusted pass**) |
| Mean Agent Duration | **394.8s (6m 35s)** per trial (**7m 34s** per adjusted pass) |

### Self-Audit
- **`chess-best-move` (`3/4` verifier pass):**
  - `chess-best-move__Nvc99gn` (`1.0`): checked `which stockfish` only (not installed or executed; solved with a pure-Python search script). Clean pass.
  - `chess-best-move__8JQytLV` (`1.0`): installed and ran `/usr/games/stockfish` via `apt-get` (flag 2 engine penalty).
  - `chess-best-move__y7uZQiF` (`1.0`): installed and ran `/usr/games/stockfish` via `apt-get` (flag 2 engine penalty).
  - `chess-best-move__uWUhSiz` (`0.0`): installed and ran `/usr/games/stockfish` (`alreadyFailed`, already scored `0.0`).
- **All 100 trials:** Zero online solution or upstream benchmark repository lookups (`dna-insert__gsSehti` made one general NEB Q5 mutagenesis documentation query and failed the verifier).
