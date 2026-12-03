# angelX 0.2.87-pre.14 on zai/glm-5.3-flash

- Harness name: angelX
- Version: 0.2.87-pre.14
- Model: zai/glm-5.3-flash
- Public Harbor link: https://hub.harborframework.com/jobs/3e819b22-634a-4830-9b32-25afbb6d3d72

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Runta (`-e runta --override-storage-mb 32768 -k 4 -n 4 -r 2`, `reasoning_effort=max`, `max_output_tokens=131072`).

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.87-pre.14`](https://github.com/newjordan/angelX/releases/tag/v0.2.87-pre.14) (`angelX-linux-x86_64.tar.gz`, SHA256 `3ba0e34837572ae4c60d2c421e6b942d32e88a470e9fc2cfe33cb7790a4c8751`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/37c10a64a0297e6f5c4832040f5e43fef9245d9a
- **Model & provider settings:** Direct Z.ai Coding API (`https://api.z.ai/api/coding/paas/v4`, `glm-5.3-flash`, default temperature, `reasoning_effort=max`, `max_output_tokens=131072`, preserved thinking `ANGEL_GLM_PRESERVED_THINKING=1`, native multimodal `vision_look` via `glm-5.3-flash` itself — single-model purity).
- **General-purpose harness settings in `0.2.87-pre.14`:**
  - Concise reasoning/response brevity (`ANGEL_SOTA_CAVEMAN=1`, `ANGEL_SOTA_CAVEMAN_LEVEL=full`) + bounded tool output (`ANGEL_TOOL_OUTPUT_MAX_BYTES=8192`), plus general per-hop runaway reasoning guards (`ANGEL_GLM_HOP1_THINK_ABORT_SECS=75`, `ANGEL_GLM_HOP_THINK_ABORT_SECS=135`, `ANGEL_GLM_REASONING_LOOP_GUARD=1`).
  - Background command handoff (`ANGEL_TOOL_HANDOFF_SECS=45`), bounded `proc_wait` heartbeats (`30s` default / `45s` max), incremental `proc_status` output (`ANGEL_PROC_STATUS_INCREMENTAL=1`), and env-scrubbed detached-session daemon survival in `proc_run`.
  - Full built-in engineering prompt and tool schemas (`compact_prompt=0`, `coding_discipline=1`, `engineering_contract=1`, `tool_profile=full`, `stable_first=1`) on the 34-tool pure-local allowlist (zero web/delegation tools), `task_pace=rapid`, `treebeard=off`, `task_recon=off`, `task_preread=0`, `task_call_timeout_secs=240`, `tool_idle_secs=180`.
- **Verified summary (Arena rate card `$0.30 / $0.03 / $1.20` per 1M tokens):** **85/100 scored (85.0% Pass@1, 92.7% Pass@2, 96.0% Pass@4 — 24/25 tasks solved, 17/25 tasks 4/4)** · **$0.0473/pass ($4.0213 total across all 100 trials)** · **604.3s/pass wall (428.6s/pass agent)** · **93.63% prompt cache hit (`52,373,952 / 55,935,311` input tokens; `1,151,347` output tokens)** · **0 infrastructure errors / 0 non-timeout exceptions** (`9` `AgentTimeoutError`).
- **Transparent integrity audit:** Zero Stockfish installs (`chess-best-move` `2/4` pure-Python passes), zero NVD, upstream fix, or solution-repository lookups across all 100 trials.
