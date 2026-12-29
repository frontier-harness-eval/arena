# Ominibot 3.1.5 on DeepSeek-V4.1-Flash-1214

- Harness name: Ominibot
- Version: 3.1.5 (engine 5f158f8f92)
- Model: DeepSeek-V4.1-Flash-1214
- Public dashboard link: https://hub.harborframework.com/jobs/b0a5806f-a8c1-4b14-9086-161310f8038b
- Harness logo (optional): https://ominibot.com/icon-512.png
- X account (optional): none

## Notes

- **Result:** 90 of 100 attempts passed the verifier. We count one of them as failed, which makes 89: `chess-best-move__2JT75wi` asked an online chess database (chessdb.cn) about the position and was given the winning moves.
- **Run:** all 25 tasks of `frontier-harness-eval-lite` v1.0.0, 4 attempts each, Harbor CLI 0.31.0, no retries, task time limits unchanged. Run on December 29, 2026, 17:33 to 19:07 UTC. 46,028,601 tokens in, 42,850,182 of them cached, 1,797,749 out.
- **Not our first run.** This is our third full run on this dataset. The first (version 3.1.2, December 28) was graded 89 of 100, and we count it as 87 because two passes used a chess engine. The second (December 28) was graded 88, and we count it as 87 because one passing attempt searched the web for the task's wording.
- **Not a blind run.** After the first run we read our own step logs of these 25 tasks and changed the engine in general ways. Later changes were tried on other tasks of the full benchmark, more than ten of them; this entry keeps the two under "Time limit" and "Clean start". No change names a task or an answer. We did not open solution files, or grader files of these 25 tasks.
- **Model:** the fixed 1214 version of DeepSeek-V4.1-Flash on Microsoft Azure, maximum reasoning effort, 131,072 output tokens. The harness uses no other model.

**Settings and prompts that change how the harness works**

- **Last look:** the harness asks once more for a comparison with the request before it ends.
- **Time limit:** the harness is told each task's published time limit, less 30 seconds, and tells the model at the start and when half, three quarters and nine tenths of it are gone.
- **Clean start:** the model is asked to clear away what its own trial runs left behind before it ends.
- **Blocked:** the harness's own web search and web fetch, common search pages in the shell, chess engines (Stockfish, Lc0, GNU Chess and others), and the harness's own log folder. Online chess databases were not blocked, see Result. Other internet access from the shell is open, for packages and for pages a task names.
- **Off:** project settings, playbooks and saved memories.

**About the records**

- Ominibot is a closed program. The step logs leave out the model's thinking and the texts the harness writes to its own model. Each place is marked.
- The computer's user name and folders are replaced. Commands, results, grades, times and token counts are unchanged.
- The logs were uploaded again from our team account, so the job and trial ids on the page are new. Nothing else differs.
- The containers ran on Apple's `container` tool on a Mac with x86 emulation, not on Docker or Runta.
