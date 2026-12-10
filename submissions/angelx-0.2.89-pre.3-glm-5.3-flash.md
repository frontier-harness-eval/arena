# angelX 0.2.89-pre.3 on zai/glm-5.3-flash

- Harness name: angelX
- Version: 0.2.89-pre.3
- Model: zai/glm-5.3-flash
- Public dashboard link: https://hub.harborframework.com/jobs/638cfd94-dd2f-44b2-9228-6a9e53bab2b5
- X account (optional):

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Harbor (`-e docker -k 4 -n 3 -r 2`, `reasoning_effort=max`, `max_output_tokens=131072`) and uploaded publicly to Harbor Hub (superseding our earlier #24 and excluded #8).

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.89-pre.3`](https://github.com/newjordan/angelX/releases/tag/v0.2.89-pre.3) (`angelX-linux-x86_64.tar.gz`, SHA256 `f327c9cfcfca49b20ed9a9b80f52d1eb74c0f109f4645d53d3f7cadb773bc198`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/6c92b7d1f5ba42e5676c0d9bbf71b14671ce4401
- **Model & provider settings:** Direct Z.ai Coding API (`https://api.z.ai/api/coding/paas/v4`, `glm-5.3-flash`, default temperature, `reasoning_effort=max`, `max_output_tokens=131072`, preserved thinking `ANGEL_GLM_PRESERVED_THINKING=1`, native multimodal `vision_look` via `glm-5.3-flash` itself — single-model purity).
- **General-purpose harness settings in `0.2.89-pre.3`:**
  - Self-contained engineering contract (`engineering_contract=1`, `coding_discipline=1`, `compact_prompt=0`, `tool_profile=full`, `stable_first=1`) on the 34-tool pure-local allowlist (zero web/delegation tools), with full un-compressed output (`ANGEL_SOTA_CAVEMAN=0`).
  - Bounded GLM runaway reasoning guard (`ANGEL_GLM_HOP1_THINK_ABORT_SECS=60`, `ANGEL_GLM_HOP_THINK_ABORT_SECS=120`, `ANGEL_GLM_REASONING_LOOP_GUARD=1`), stepping down retry 2/2 to `reasoning_effort="low"` with `tool_choice="required"` and a `180s` ceiling.
  - Bounded tool output (`8192` bytes), background command handoff (`ANGEL_TOOL_HANDOFF_SECS=45`), `proc_wait` (`90s` default / `180s` max), incremental `proc_status`, `task_pace=rapid`, `task_call_timeout_secs=240`, `tool_idle_secs=180`.
- **Verified summary (Arena rate card `$0.15 / $0.03 / $0.50` per 1M tokens):** **88/100 overall (88.0% overall · 88/99 = 88.89% scored, 94.0% Pass@2, 96.0% Pass@4 — 24/25 tasks solved, 19/25 tasks 4/4, `4/4` `caffe-cifar-10`, `4/4` `rstan-to-pystan`, `3/4` `chess-best-move`)** · **$0.0263/pass ($2.3136 total)** · **457.0s/pass wall (402.9s/pass agent)** · **92.69% prompt cache hit (`41,293,120 / 44,548,404` input tokens; `1,173,060` output tokens)** · **0 non-timeout errors** (`3` `AgentTimeoutError`, one of which produced no verifier output).
- **Transparent integrity audit:** Zero Stockfish installs or engine executions across all 4 `chess-best-move` trials (`3/4` pure-Python negamax/alpha-beta passes), zero NVD/advisory/upstream lookups, zero solution-repository lookups, and zero secret leaks across all 100 trials.
