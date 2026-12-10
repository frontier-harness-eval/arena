# hya 0.59.0 on glm-5.3

- Harness name: hya
- Version: 0.59.0
- Model: glm-5.3
- Public dashboard link: https://8082-8119fd2b-4e0d-46e6-bc2b-745f00456e18.runta.dev
- X account (optional): @ChronoFoundry

## Notes

### Run configuration
- **Harness:** [hya](https://github.com/chrono-foundry/hya) 0.59.0, an open-source multi-agent coding runtime written in Rust, run as a Runta custom external agent (`custom_agent:CustomAgent`).
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite` (25 tasks × 4 attempts = 100 trials) on Runta Evaluations, 4 concurrent trials, timeout multiplier 1.0, no retries.
- **Model & provider:** `glm-5.3` through the Z.ai Coding API (`https://api.z.ai/api/coding/paas/v4`), `reasoning_effort=max`.

### Observed summary
Computed from each trial's `result.json` with the rules in `leaderboard/scripts/build-submissions.mjs` and `leaderboard/src/lite.js`, at the Arena's Baseten list price for GLM-5.3 (`$1.40 / $0.14 / $4.40` per 1M input / cached input / output tokens).

| Metric | Value |
| --- | --- |
| Scored trials | 97 / 100 (3 `EnvironmentStartTimeoutError` infra errors, not scored) |
| Pass@1 | **81 / 97 (83.5%)** |
| Tasks solved | 23 / 25 |
| Prompt cache hit rate | **93.34%** (`75,517,696 / 80,908,886` input tokens) |
| Output tokens | `2,977,085` |
| Estimated cost (Arena list price) | **$31.22** total · `$0.3243` / task · **$0.3883** / pass |
| Time (trial start to finish) | `15m 19s` / task · `18m 20s` / pass |

This run was first submitted in issue #38.
