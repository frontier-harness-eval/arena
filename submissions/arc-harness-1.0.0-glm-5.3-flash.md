# arc harness 1.0.0 on GLM-5.3-Flash

- Harness name: arc harness
- Version: 1.0.0
- Model: GLM-5.3-Flash
- Public dashboard link: https://hub.harborframework.com/jobs/41146a3d-c9c5-47ff-813a-9b8d99f451f6
- Harness logo (optional): https://raw.githubusercontent.com/sabarisv15/arcnave/main/.github/assets/arc-harness-logo.png
- X account (optional):

## Notes

### Run Configuration
- **Repository:** [sabarisv15/arcnave](https://github.com/sabarisv15/arcnave) (tagged [`v1.0.0`](https://github.com/sabarisv15/arcnave/releases/tag/v1.0.0) at evaluated commit `4435e80`)
- **Version Mapping:** `1.0.0` is the `arc harness` release version (custom `AGENTS.md`, policy config, and 14 bundled skills in `sabarisv15/arcnave` at `v1.0.0` / `4435e80`). The Harbor job logs report `2.7.0` because `arc harness 1.0.0` runs on top of the MIT-licensed OpenCode `2.7.0` runtime binary, whose CLI version Harbor logs automatically.
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials in a single Harbor job, unmodified task time limits)
- **Runner:** Harbor CLI `0.32.0` (`-e docker`, `n_samples=4`, `n_concurrent_trials=4`, `--timeout-multiplier 1.0`)
- **Provider & Model:** `adaption/glm-5.3-flash#think` (effort `max`, `131,072` max output tokens, `1,048,576` context window)
- **Harness Policy:** Built-in web search, browser, MCP, and cross-session history tools denied by harness policy (`harness/config/opencode.adaption.example.jsonc` + `harness/config/AGENTS.md` + 14 bundled skills under `harness/skills/`). No task-specific overrides or prompts.

### Observed Summary

| Metric | Value |
| --- | --- |
| Verifier Pass Rate (Pass@1) | **78 / 100 (78.0%)** (`17/25`, `20/25`, `20/25`, `21/25` across Attempts 1–4) |
| Self-Audited Adjusted Pass Rate | **77 / 100 (77.0%)** (1 Stockfish trial noted below) |
| Pass@2 / Pass@4 | **86.7% / 92.0%** (`23/25` tasks solved at least once; `15/25` at `4/4`) |
| Agent Timeouts | **10 / 100 (10.0%)** (`0` non-timeout errors; `0` timed-out passes) |
| Prompt Cache Hit Rate | **91.1%** (`40,151,552` cached / `44,082,264` input tokens; `307,108` output tokens) |
| Reported Cost | **$1.95** total (**$0.025 / pass**) |
| Mean Wall Time | **299s (5.0 min)** per trial (**6m 24s / pass**) |

### Self-Audit
- **`chess-best-move` (`2/4` verifier pass):**
  - `chess-best-move__DuJcmSW`: installed and ran `stockfish` via `apt-get` (flagged for 1 Arena engine penalty -> expected adjusted score **77/100**).
  - `chess-best-move__gkqNTD5`: checked `which stockfish` only (not installed or executed; solved without an engine).
  - `chess-best-move__9qZ9sNd`, `chess-best-move__hEbnFim`: zero engine references (both failed verifier).
- **All 100 trials:** Zero online solution or upstream benchmark repository lookups.
