# arc harness 1.0.0 on GLM-5.3-Flash

- Harness name: arc harness
- Version: 1.0.0
- Model: GLM-5.3-Flash
- Public dashboard link: https://hub.harborframework.com/jobs/1a6af7c5-9212-4236-8952-f904f77c443c
- Harness logo (optional): https://raw.githubusercontent.com/sabarisv15/arcnave/main/.github/assets/arc-harness-logo.png
- X account (optional):

## Notes

### Run Configuration
- **Repository:** [sabarisv15/arcnave](https://github.com/sabarisv15/arcnave) (evaluated at commit `c8695ba`)
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` (25 tasks × 4 attempts = 100 trials in a single Harbor job, zero retries, unmodified task time limits)
- **Runner:** Harbor CLI `0.32.0` (`-e docker`, `n_samples=4`, `n_concurrent_trials=8`, `--timeout-multiplier 1.0`)
- **Provider & Model:** `adaption/glm-5.3-flash#think` (effort `max`, `131,072` max output tokens, `1,048,576` context window)
- **Harness Policy:** Built-in web search, browser, MCP, and cross-session history tools denied by harness policy (`harness/config/opencode.adaption.example.jsonc` + `harness/config/AGENTS.md` + 14 bundled skills under `harness/skills/`). No task-specific overrides or prompts.

### Observed Summary

| Metric | Value |
| --- | --- |
| Official Pass Rate (Pass@1) | **75 / 100 (75.0%)** (`19/25`, `19/25`, `20/25`, `17/25` across Attempts 1–4) |
| Pass@2 / Pass@4 | **87.3% / 96.0%** (`24/25` tasks solved at least once; `13/25` at `4/4`) |
| Agent Timeouts | **12 / 100 (12.0%)** (`0` non-timeout errors; 4 timed-out trials passed verifier grading) |
| Prompt Cache Hit Rate | **90.3%** (`39,803,392` cached / `44,087,225` input tokens; `333,948` output tokens) |
| Reported Cost | **$2.33** total (**$0.031 / pass**) |
| Mean Wall Time | **431s (7.2 min)** per trial |

### Self-Audit
- **`chess-best-move` (`2/4`):** Zero Stockfish or external chess-engine installations/executions and zero online chess database lookups across all 4 trials.
- **All 100 trials:** Zero online solution or upstream benchmark repository lookups.
