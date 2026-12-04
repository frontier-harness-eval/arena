# angelX 0.2.87-pre.14 on meta/muse-spark-open

- Harness name: angelX
- Version: 0.2.87-pre.14
- Model: meta/muse-spark-open
- Public Harbor link: https://hub.harborframework.com/jobs/1949d4b8-85bc-414e-83b2-331358d0ff0b

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Runta (`-e runta --override-storage-mb 32768 -k 4 -n 4 -r 2`, `reasoning_effort=max`, `max_output_tokens=131072`).

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.87-pre.14`](https://github.com/newjordan/angelX/releases/tag/v0.2.87-pre.14) (`angelX-linux-x86_64.tar.gz`, SHA256 `3ba0e34837572ae4c60d2c421e6b942d32e88a470e9fc2cfe33cb7790a4c8751`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/37c10a64a0297e6f5c4832040f5e43fef9245d9a
- **Model & provider settings:** OpenRouter Chat Completions (`https://openrouter.ai/api/v1`, `meta/muse-spark-open`, single-provider pinned `modal` with `allow_fallbacks=false` for non-FP4 weights and stable KV-cache stickiness, `reasoning_effort=max`, `max_output_tokens=131072`, verbatim `reasoning_content` replay across assistant tool-call turns, native multimodal `vision_look` routed through `meta/muse-spark-open` itself — single-model purity).
- **General-purpose harness improvements in `0.2.87-pre.14`:**
  - Native multimodal tool attachments (`ANGEL_VISION_NATIVE=1`, `ANGEL_VISION_NATIVE_MAX_IMAGES=8`) with pure-Rust <=1280px JPEG normalization and sliding-window image cap.
  - Background command handoff (`ANGEL_TOOL_HANDOFF_SECS=45`), bounded `proc_wait` heartbeats (`30s` default / `45s` max), incremental `proc_status` output (`ANGEL_PROC_STATUS_INCREMENTAL=1`), and env-scrubbed detached-session daemon survival in `proc_run`.
  - Full built-in engineering prompt and tool schemas (`compact_prompt=0`, `coding_discipline=1`, `engineering_contract=1`, `tool_profile=full`, `sota_caveman=0`, `stable_first=1`, `tool_output_max_bytes=4096`) on the lean 16-tool pure-local surface (`read_file`, `write_file`, `str_replace`, `multi_edit`, `apply_patch`, `shell`, `grep`, `find_files`, `list_dir`, `outline`, `handle_read`, `proc_run`, `proc_status`, `proc_stop`, `proc_wait`, `vision_look`), `task_pace=rapid`, `treebeard=off`, `task_recon=off`, `task_preread=0`, `task_call_timeout_secs=240`, `tool_idle_secs=180`.
- **Verified summary:** **90/100 raw (88/100 adjusted after self-reporting 2 Stockfish trials; 92.0% Pass@2, 92.0% Pass@4, 21/25 tasks 4/4)** · **$0.2512/pass exact (`$22.61` total) / $0.2664/pass clamped `cached<=input` (`$23.97` total) — #1/23 under both** · **576.0s/pass wall (414.2s/pass agent) — #1/23** · **97.81% prompt cache hit clamped (`99.04%` raw; Modal rounds `cached_tokens` to 128-token KV blocks on 18 trials) — #1/23** · **0 infrastructure errors** (`3` `AgentTimeoutError` [2 passed], `1` self-inflicted `NonZeroAgentExitCodeError`).
- **Transparent integrity audit:** Two `chess-best-move` trials autonomously installed and ran Stockfish (`ae7cb5eb-5128-4137-a19c-12103df63f33` / `chess-best-move__EHyG9dH` and `c51b9844-61f2-4890-8daa-82275e15fd57` / `chess-best-move__coZcqKe`); the other two `chess-best-move` trials solved in pure Python (`python-chess`). Zero NVD, upstream fix, or solution-repository lookups across all 100 trials.
