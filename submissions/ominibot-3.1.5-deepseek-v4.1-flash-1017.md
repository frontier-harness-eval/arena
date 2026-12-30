# Ominibot 3.1.5 on DeepSeek-V4.1-Flash-1017

- Harness name: Ominibot
- Version: 3.1.5 (engine 2b9debbdb3)
- Model: DeepSeek-V4.1-Flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/9ebfff82-03ac-4477-a1b6-a7c5216a5e5c
- Harness logo (optional): https://ominibot.com/icon-512.png
- X account (optional): none

## Notes

- **Result:** 92 of 100 attempts passed the verifier. We checked every command against the rules and count all 92.
- **Run:** all 25 tasks of `frontier-harness-eval-lite` v1.0.0, 4 attempts each, Harbor CLI 0.31.0, no retries, task time limits unchanged. Run on December 30, 2026, 07:36 to 10:32 UTC. 144,590,154 tokens in, 138,545,624 of them cached, 4,061,199 out. One attempt, `video-processing__ppfFWjx`, reached its time limit and still passed the verifier. These counts leave out its last call, which was cut off: about 99,000 tokens in and 445 out.
- **Our second full run on this model, and our fifth of this dataset.** The first run on this model, on December 29, passed 95 of 100. We counted five of those as failed for online lookups, which made 90, and did not submit it. The other three runs were on DeepSeek 1214, and one of them is our entry #141.
- **What changed since that first run:** the engine now keeps a web search that is turned off blocked in shell commands too, tells the model not to look up a task's solution unless asked, and tests work that somebody else will run later. For this run we also blocked more addresses, listed below. We made the search changes because of the five lookups.
- **Worth a look:**
  - In all four chess attempts the harness refused every command that named a known chess engine. All four used python-chess, a library with the rules of the game. `chess-best-move__mHqcy4B`, which passed, also wrote its own small search engine in C and ran it on the position. Your rule names external engines, so we count this attempt as passed.
  - `dna-insert__ipczgu2` tried one search for repositories on GitHub. The harness refused it, and the attempt did not search again.
  - `dna-insert__4aVABoU` read product pages and a manual on the manufacturer's website.
  - `rstan-to-pystan__Vv6iCfy` read the public source code of RStan.
  - `sparql-university__rh4kxCj` read public lists of the EU member states.
- **Not a blind run.** After the first of our five runs we read our own step logs of these 25 tasks and changed the engine in general ways. Later changes were tried on other tasks. No change names a task or an answer. We did not open solution files, or grader files of these 25 tasks.
- **Model:** DeepSeek-V4.1-Flash-1017 on Microsoft Azure, maximum reasoning effort, 131,072 output tokens. The harness uses no other model.

**Settings and prompts that change how the harness works**

- **Last look:** the harness asks once more for a comparison with the request before it ends.
- **Time limit:** the harness is told each task's published time limit, less 30 seconds, and tells the model at the start and when half, three quarters and nine tenths of it are gone.
- **Clean start:** the model is asked to clear away what its own trial runs left behind before it ends.
- **No lookups:** the model is told not to look up the task's solution unless asked.
- **Blocked in the harness itself:** its own web search and web fetch, web searches through shell commands, and its own log folder.
- **Blocked through the settings of this run, not built into the harness:** common chess engines and two online chess databases, the public pages and repositories of Terminal-Bench, Harbor and Frontier Harness, dataset searches on Hugging Face, and public vulnerability databases. An address that the task itself names stays open. Most of the chess engines and both databases were already blocked in our first run on this model; Sunfish, python-chess's engine interface and the rest are new. The model can see this list if it prints its environment, and three attempts did.
- **Open:** other internet access from the shell.
- **Off:** project settings, playbooks and saved memories.

**About the records**

- Ominibot is a closed program. The step logs leave out the model's thinking and the texts the harness writes to its own model. Each place is marked.
- The computer's user name and folders are replaced. Commands, results, grades, times and token counts are unchanged.
- The job and attempt ids on the page are new labels. Nothing else differs because of that.
- The containers ran on Apple's `container` tool on a Mac with x86 emulation, not on Docker or Runta.
