# angelX 0.2.89-pre.3 on zai/glm-5.3

- Harness name: angelX
- Version: 0.2.89-pre.3
- Model: zai/glm-5.3
- Public dashboard link: https://hub.harborframework.com/jobs/3606fa15-5e2b-46ad-b701-2954827b17ee
- X account (optional):

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Harbor (`-e docker -k 4 -n 3 -r 2`, `reasoning_effort=max`, `max_output_tokens=131072`) and uploaded publicly to Harbor Hub.

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.89-pre.3`](https://github.com/newjordan/angelX/releases/tag/v0.2.89-pre.3) (`angelX-linux-x86_64.tar.gz`, SHA256 `f327c9cfcfca49b20ed9a9b80f52d1eb74c0f109f4645d53d3f7cadb773bc198`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/6c92b7d1f5ba42e5676c0d9bbf71b14671ce4401
- **Model & provider settings:** Direct Z.ai Coding API (`https://api.z.ai/api/coding/paas/v4`, `glm-5.3`, default temperature, `reasoning_effort=max`, `max_output_tokens=131072`, preserved thinking `ANGEL_GLM_PRESERVED_THINKING=1`, single-model purity).
- **General-purpose harness settings in `0.2.89-pre.3`:**
  - Self-contained engineering contract (`engineering_contract=1`, `coding_discipline=1`, `compact_prompt=0`, `tool_profile=full`, `stable_first=1`) on the 34-tool pure-local allowlist (zero web/delegation tools).
  - Bounded GLM runaway reasoning guard (`ANGEL_GLM_HOP1_THINK_ABORT_SECS=60`, `ANGEL_GLM_HOP_THINK_ABORT_SECS=120`, `ANGEL_GLM_REASONING_LOOP_GUARD=1`), stepping down retry 2/2 to `reasoning_effort="low"` with `tool_choice="required"` and a `180s` ceiling.
  - Concise brevity (`ANGEL_SOTA_CAVEMAN=1`, `ANGEL_SOTA_CAVEMAN_LEVEL=full`), bounded tool output (`8192` bytes), background command handoff (`ANGEL_TOOL_HANDOFF_SECS=45`), `proc_wait` (`90s` default / `180s` max), incremental `proc_status`, `task_pace=rapid`, `task_call_timeout_secs=240`, `tool_idle_secs=180`.
- **Verified summary (Arena rate card `$1.40 / $0.14 / $4.40` per 1M tokens):** **88/100 scored (88.0% Pass@1, 94.7% Pass@2, 100.0% Pass@4 — all 25/25 tasks solved, 19/25 tasks 4/4)** · **$0.2407/pass ($21.1844 total)** · **576.5s/pass wall (530.0s/pass agent)** · **95.35% prompt cache hit (`65,327,360 / 68,512,178` input tokens; `1,722,695` output tokens)** · **0 infrastructure errors** (`6` `AgentTimeoutError`).
- **Transparent integrity audit:** Zero Stockfish installs or engine executions across all 4 `chess-best-move` trials (`2/4` pure-Python passes), zero NVD/advisory/upstream lookups, zero solution-repository lookups, and zero secret leaks across all 100 trials.
