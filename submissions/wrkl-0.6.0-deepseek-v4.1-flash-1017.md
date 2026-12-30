# Workloom wrkl 0.6.0 on DeepSeek-V4.1-Flash-1017

- Harness name: Workloom wrkl
- Version: 0.6.0 (logged as `wrkl` 1.0.0 / `wrkl-exec` 2.0.0; exact commit [`7744266`](https://github.com/useworkloom/wrkl/commit/7744266ca6f127e5feb08c92021fa9e90449dc79), tag [`wrkl-exec-0.6.0`](https://github.com/useworkloom/wrkl/tree/wrkl-exec-0.6.0))
- Model: DeepSeek-V4.1-Flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/0394f1ae-7d2a-4ad3-99cc-ec0505f7646f
- Harness logo (optional): https://wrkl.dev/assets/apple-touch-icon.png
- X account (optional): @useworkloom

## Notes

- **Result:** 94 of 100 attempts passed the verifier (0 infrastructure errors, 0 timeouts, 0 integrity penalties). 22 of 25 tasks passed 4/4 (100%); `large-scale-text-editing` and `video-processing` passed 3/4; `pytorch-model-cli` passed 0/4.
- **Run:** All 25 tasks of `frontier-harness-eval-lite` v1.0.0, 4 attempts each, Harbor CLI 0.32.0, local Docker environment (`-e docker`), no retries, published task time limits unchanged. Run on December 29–30, 2026, 22:58 to 02:32 UTC. 141,097,446 input tokens (113,608,192 cached, 80.5% cache hit rate), 5,115,342 output tokens, estimated $13.03 total ($0.1386/pass).
- **Version strings in logs:** `@useworkloom/wrkl` `package.json` is `1.0.0` and `src/exec/agent.mjs` / `src/exec/atif.mjs` in `7744266` defaulted `agentVersion` to `2.0.0`, while the Harbor adapter and this PR labeled the `wrkl-exec` milestone `0.6.0`. All three refer to commit [`7744266`](https://github.com/useworkloom/wrkl/commit/7744266ca6f127e5feb08c92021fa9e90449dc79).
- **Prior development runs:** Not our first run on Lite. Prior runs (`v0.4.1`, `v0.5`) were used to diagnose general harness bugs (multimodal payload compaction preventing HTTP socket resets, reading each task's published `task.toml` timeout instead of a hardcoded default, raising default step cap from 100 to 200, and fixing a bug where read-only shell commands cleared the pre-finish verification tracker). No prompt or tool rule names any benchmark task, dataset, or answer, and no hidden grader/solution files were supplied to the harness.
- **Integrity audit:** Audited all 100 trajectories (`ATIF-v1.6`, 100/100 valid). Zero online answer lookups, zero chess engine runs (all 4 `chess-best-move` passes used the agent's own Python search; two trials ran `which stockfish` which returned not installed), zero second-model calls (all 4 `code-from-image` passes used DeepSeek-V4.1-Flash-1017 directly via `view_image`).
- **Model:** Fixed `DeepSeek-V4.1-Flash-1017` deployment on Microsoft Azure Foundry, `reasoning_effort: "max"`, `max_tokens: 131072`. Single model only; no secondary or vision-helper model is used.

**Settings and prompts that change how the harness works**

- **Zero-dependency tool loop:** 7 built-in tools (`bash`, `read_file`, `write_file`, `edit_file`, `list_files`, `grep`, `view_image`) in pure Node.js (`>=22`) with prompt-cache-first message framing.
- **Dynamic timeout & wrap-up notice:** Reads each task's published `[agent].timeout_sec` from `task.toml`, clamps individual `bash` timeouts against remaining budget, and emits a single wrap-up reminder near the end of the wall-clock or step budget so in-progress work is written and verified on disk.
- **Pre-finish verification gate:** Tracks file mutations vs verification commands; if the agent tries to finish after mutating files without running a verification command (excluding read-only listings like `ls`/`cat`/`head`/`tail`), the harness asks once to verify deliverables on disk before ending.
- **Multimodal compaction:** Compacts older base64 images out of conversation history when payload size grows, and appends a general note suggesting contact sheets after 6 individual `view_image` calls.
- **`arena_guard` (`--arena-guard` / `FH_RULES=arena`):** A negative blocklist on the `bash` tool (`src/exec/tools.mjs:231` in commit `7744266`) that blocks commands matching external chess engines (`stockfish`, `leela`, `komodo`) or benchmark domains (`frontier-harness-eval`, `terminal-bench`, `tbench.ai`, `harborframework`) and returns an error instructing the model to solve the task with local code instead. It adds no hints or task instructions.
- **Open source:** `wrkl` is open-source (MIT) by Workloom (https://useworkloom.com) at https://github.com/useworkloom/wrkl (homepage https://wrkl.dev).
