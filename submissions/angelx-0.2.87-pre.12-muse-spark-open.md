# angelX 0.2.87-pre.12 on meta/muse-spark-open

- Harness name: angelX
- Version: 0.2.87-pre.12
- Model: meta/muse-spark-open
- Public Harbor link: https://hub.harborframework.com/jobs/b5e71e5e-5a59-46a9-917d-8ccc9cb252b5

## Notes

Native Rust coding agent harness (`angelX`, https://github.com/newjordan/angelX) evaluated on `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0` via Runta (`-e runta --override-storage-mb 32768 -k 4 -n 6`, `reasoning_effort=max`, `max_output_tokens=131072`).

100% general-purpose configuration (zero task-specific logic, rules, hints, or web/delegation tools):
- **Agent binary:** Unmodified official prebuilt Linux x86_64 release [`angelX v0.2.87-pre.12`](https://github.com/newjordan/angelX/releases/tag/v0.2.87-pre.12) (`angelX-linux-x86_64.tar.gz`, SHA256 `b447f5944f6df86344981b87f491fd21bd1c8f3f9089b02a84f377b77603974d`).
- **Pinned Harbor agent revision:** https://gist.github.com/newjordan/04151ec9e65f9d10e60189efc4b376aa/ed6d393bbd28043f86533a8d9f6c376cbfecfdec
- **Model & provider settings:** OpenRouter Chat Completions (`https://openrouter.ai/api/v1`, `meta/muse-spark-open`, single-provider pinned `baseten` with `allow_fallbacks=false` to eliminate multi-provider KV-cache resets, `reasoning_effort=max`, `max_output_tokens=131072`, verbatim `reasoning_content` replay across assistant tool-call turns, native `["text","image"]` multimodal `vision_look` via `meta/muse-spark-open` itself — single-model purity).
- **General-purpose harness improvements in `0.2.87-pre.12`:**
  - Single-provider KV-cache stickiness (`baseten` only, `allow_fallbacks=false`) combined with concise reasoning/response brevity (`ANGEL_SOTA_CAVEMAN=1`, `ANGEL_SOTA_CAVEMAN_LEVEL=full`) and bounded tool output (`ANGEL_TOOL_OUTPUT_MAX_BYTES=8192`), lifting prompt cache hit rate from `92.33%` to **`95.70%` (#1/23)** while slashing uncached input tokens by **36.6%** (`50,668 -> 32,104` unc/task) and reducing replica cache drops `6.6x` (`73 -> 12` across 2,230 hops).
  - Full built-in engineering prompt and tool descriptions (`compact_prompt=0`, `coding_discipline=0`, `engineering_contract=1`, `tool_profile=full`) on the lean 16-tool pure-local surface (`CURATED_TOOLS`, zero web/delegation tools), `task_pace=rapid`, `treebeard=off`, `task_recon=off`, `task_preread=0`, `task_call_timeout_secs=240`, `tool_idle_secs=180`, and persistent services (`ANGEL_PROC_PERSISTENT_SERVICES=1`).
- **Verified summary:** **87/100 scored (87.0% Pass@1, 94.7% Pass@2, 100.0% Pass@4 — all 25/25 tasks solved, 18/25 tasks 4/4)** · **$0.2548/pass (#1/23)** ($0.2217/task, $22.17 total across all 100 trials) · **484s/pass agent / 640s/pass wall (#1/23)** · **95.70% prompt cache hit (#1/23)** · **32,104 uncached input tokens/task** · **0 infrastructure errors / 0 non-timeout exceptions**.
