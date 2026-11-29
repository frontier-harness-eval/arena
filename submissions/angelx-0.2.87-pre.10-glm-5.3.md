# angelX 0.2.87-pre.10 on zai/glm-5.3

- Harness name: angelX
- Version: 0.2.87-pre.10
- Model: zai/glm-5.3
- Public Harbor link: https://hub.harborframework.com/jobs/8c5a5443-e7b2-4f64-9b1c-b54e539d84d0

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Runta (`-e runta --override-storage-mb 32768 -k 4 -n 8`, `reasoning_effort=max`, `max_output_tokens=131072`).

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.87-pre.10`](https://github.com/newjordan/angelX/releases/tag/v0.2.87-pre.10) (`angelX-linux-x86_64.tar.gz`, SHA256 `6a1b2d59dbee5604b0f3ee304213b1b92a220bccc55196e9de35ec0d2414fb4f`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/4aaf330d3f37438fd631c02287e10665b57d925b
- **Model & provider settings:** Direct Z.ai Coding API (`https://api.z.ai/api/coding/paas/v4`, `glm-5.3`, default temperature, `reasoning_effort=max`, `max_output_tokens=131072`, preserved thinking `ANGEL_GLM_PRESERVED_THINKING=1`, strictly text-only single-model purity — zero external vision sidecar or delegation).
- **General-purpose harness improvements in `0.2.87-pre.10`:**
  - General per-hop runaway reasoning abort (`ANGEL_GLM_HOP1_THINK_ABORT_SECS=60`, `ANGEL_GLM_HOP_THINK_ABORT_SECS=150`, `ANGEL_GLM_REASONING_LOOP_GUARD=1`) with bounded single-retry immediate action recovery while preserving GLM thinking state across hops.
  - Full built-in `angelX` engineering prompt & tool schemas (`compact_prompt=0`, `coding_discipline=1`, `tool_profile=full`) on the 16-tool local surface, plus `engineering_contract=1`, `task_pace=rapid`, `task_call_timeout_secs=240`, `tool_idle_secs=180`, persistent services (`ANGEL_PROC_PERSISTENT_SERVICES=1`), and 180s `--yolo` `proc_wait`.
  - Raised V8 live-policy evaluator deadline (`2000ms -> 10000ms`) with backoff retry for 1-vCPU VM stability.
- **Verified summary:** **88/100 scored (88.0% Pass@1 — +8.0% over 0.2.87-pre.7), 91.3% Pass@2, 92.0% Pass@4 (23/25 tasks solved on a text-only model, 20/25 tasks 4/4)** · **$0.3230/pass** ($0.2843/task, $28.43 total across all 100 trials) · **709s/pass** (624s/task) · **95.60% prompt cache hit (#1/23)** · **38,100 uncached input tokens/task** · **0 infrastructure errors / 0 non-timeout exceptions**.
