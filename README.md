<h1 align="center">FrontierHarness Arena</h1>

<p align="center">
  <a href="https://arena.frontierharness.org/"><img alt="Live leaderboard" src="https://img.shields.io/badge/live-leaderboard-ff6418?style=flat-square" /></a>
  <a href="https://hub.harborframework.com/datasets/frontier-harness-eval/frontier-harness-eval-lite"><img alt="Lite dataset v1.0.0" src="https://img.shields.io/badge/dataset-v1.0.0-222222?style=flat-square" /></a>
  <img alt="7 models" src="https://img.shields.io/badge/models-7-5019c5?style=flat-square" />
  <img alt="50 harness configurations" src="https://img.shields.io/badge/configurations-50-3979b8?style=flat-square" />
  <img alt="25 tasks" src="https://img.shields.io/badge/tasks-25-168a7d?style=flat-square" />
  <img alt="18,425 trials" src="https://img.shields.io/badge/trials-18%2C425-222222?style=flat-square" />
</p>

<p align="center">
  <a href="https://arena.frontierharness.org/"><strong>Explore the live results →</strong></a>
  &nbsp;·&nbsp;
  <a href="#evaluate-your-own-harness"><strong>Evaluate your own harness →</strong></a>
</p>

FrontierHarness Arena compares AI coding agent harnesses on 25 command-line tasks from FrontierHarness Eval v1.1. Select a model to see how often each harness passes, how much a pass costs, and how long it takes. [Full benchmark](https://github.com/frontier-harness-eval/eval)

<a href="https://arena.frontierharness.org/"><img src="assets/arena.png" width="100%" alt="Pass rate versus average cost per task on the Lite dataset. Pi has the lowest cost per task. OpenCode v2 and ZCode achieve successively higher pass rates at higher cost." /></a>

Each logo marks one harness configuration. The orange line connects Pi, OpenCode v2, and ZCode, showing how the highest observed pass rate rises with the average cost per task.

## Original v1.1 results

The original 22 configurations each ran 500 scored attempts across five models. The table starts with the lowest estimated cost per pass. ZCode and Alma tied for the highest original pass rate at 82.4%. See [Submitted results](#submitted-results) for community runs. The [interactive leaderboard](https://arena.frontierharness.org/) includes both sets of results.

| Harness | Cost per pass | Pass rate | Cache hit rate | Time per pass | Version |
| --- | ---: | ---: | ---: | ---: | --- |
| Pi | **$0.227** | 78.2% | 89.0% | 22m 24s | `1.4.0` |
| OpenCode v2 | $0.236 | 79.6% | 90.5% | 26m 50s | `2.2.7` |
| Codex CLI | $0.249 | 79.6% | 88.4% | 25m 12s | `0.164.0` |
| Oh My Pi | $0.262 | 76.4% | 85.7% | 24m 41s | `18.12.6` |
| ZCode | $0.264 | **82.4%** | 86.2% | 20m 05s | `0.17.0` |
| OpenCode v1 | $0.265 | 77.4% | 89.0% | 22m 46s | `1.19.4` |
| Cline CLI | $0.275 | 81.2% | 87.2% | 20m 53s | `3.0.73` |
| Alma | $0.307 | **82.4%** | 86.9% | 20m 12s | `0.4.212` |
| DSH Minimal | $0.311 | 75.2% | 90.3% | 25m 35s | `0.2.1-rc.3` |
| KimiCode | $0.311 | 80.2% | 88.8% | **19m 30s** | `2.3.1` |
| Hermes Agent | $0.316 | 81.2% | 87.8% | 23m 21s | `0.22.5` |
| Maka | $0.319 | 80.4% | 85.5% | 21m 56s | `0.2.2-dev.92.20261019` |
| DSH Creator | $0.323 | 72.0% | 91.8% | 28m 01s | `0.2.1-rc.3` |
| Grok Build | $0.328 | 80.0% | 87.7% | 23m 06s | `1.0.67` |
| MiniMax Code | $0.331 | 77.8% | 88.9% | 21m 54s | `0.6.13` |
| GitHub Copilot CLI | $0.337 | 79.4% | 85.7% | 22m 15s | `1.0.103` |
| DSH Standard | $0.346 | 71.6% | 90.9% | 27m 34s | `0.2.1-rc.3` |
| DSH Code | $0.348 | 72.8% | 89.9% | 28m 09s | `0.2.1-rc.3` |
| Claude Code | $0.364 | 78.4% | 89.2% | 24m 50s | `2.1.308` |
| mini-SWE-agent | $0.387 | 81.0% | 90.6% | 22m 18s | `2.4.6` |
| Exo | $0.392 | 70.0% | 84.8% | 27m 20s | `825318306c0e` |
| Antigravity CLI | $0.564 | 72.2% | **93.7%** | 27m 37s | `1.4.6` |

### Submitted results

The December 31 review covered 136 submissions through [#151](https://github.com/frontier-harness-eval/arena/issues/151). The leaderboard includes 78 runs from 28 community harnesses. The [submission review](https://arena.frontierharness.org/review/) gives the status of the other 58 submissions. Select a run to see its grades, penalties, trial IDs and costs.

Of 7,425 community trials, 7,393 had grades. We scored **70 of 6,630 verifier passes as failures**, leaving 6,560 passes. We found 19 online lookups, 47 uses of Stockfish, one use of Sunfish and three trials in which a second model read the supplied code image. A search for the exact task, hidden tests or answers scores zero even if it returns no match. We exclude general documentation, package downloads, locally blocked searches and checks for an engine's presence from penalties.

We checked the tool calls and output previews for all 100 Pawch trials on December 22. We checked the available logs for all 1,002 verifier passes in the 11 runs added on December 21. Some Flywork logs end early. Some angelX commands end at the log length limit. We kept earlier decisions for historical trials with missing logs. The v1.1 baseline logs are unpublished. The [submission manifest](leaderboard/data/submissions.json) records the trial IDs and reasons for each penalty. Costs use the reported tokens and list prices. We omit missing or incomplete token counts. The [Nomos job summaries](https://github.com/frontier-harness-eval/arena/pull/67) omit reasoning tokens. We recovered these counts from the public agent logs in [PR #150](https://github.com/frontier-harness-eval/arena/pull/150).

- **Workloom wrkl (community)** [`0.6.0`](https://github.com/useworkloom/wrkl/commit/7744266ca6f127e5feb08c92021fa9e90449dc79) scored 94/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-143). We checked all 4,161 tool calls. The local guard blocked both Stockfish checks. No penalties apply. Seven filtered responses lacked token counts. The estimate of $14.10 uses Arena prices for the other 93 trials. [#143](https://github.com/frontier-harness-eval/arena/pull/143)
- **Ominibot (community)** `3.1.5` scored 92/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-145). We checked 3,967 tool calls. No penalties apply. The verifier passed one video trial after a timeout. We kept its grade and time. The estimated cost of $7.54 covers the 99 trials with complete token counts. [#145](https://github.com/frontier-harness-eval/arena/pull/145)
  - The earlier build scored 88/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-141). The verifier passed 90 trials. Two chess trials scored zero. One queried an online database for winning moves. The other ran Sunfish to check the answer. The estimate of $1.68 uses [DeepSeek off-peak rates](https://api-docs.deepseek.com/quick_start/pricing/). [#141](https://github.com/frontier-harness-eval/arena/pull/141)
- **LiyanLabs (community)** `0.2.0` scored 90/100 on [Kimi K3](https://arena.frontierharness.org/review/#run-140) at maximum effort. We checked 1,783 tool calls. No penalties apply. Five interrupted responses and one Kimi summary lacked token counts. We kept the grades and times for all 100 trials. The estimated cost of $29.49 covers 97 trials. [#140](https://github.com/frontier-harness-eval/arena/pull/140)
- **Emptiness (community)** [`0.1.3`](https://github.com/AntinomyLabs/Emptiness/commit/109cf932c7dddbe066394f387d5c9ef3434a7484) scored 92/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-139). We checked all 2,391 commands. One trial searched for vendor documentation. No penalties apply. A connection reset left one video trial with incomplete usage. We kept its grade and time. The other 99 trials cost an estimated $5.29. [`0.1.2`](https://github.com/AntinomyLabs/Emptiness/commit/90dc69c562473c7c531a55b40110cc26e09a970a) scored 90/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-135). We checked all 1,378 commands. No penalties apply. Nine requests lost their connection in seven trials. We kept all grades and times. The cost estimate uses the other 93 trials and the [DeepSeek off-peak rates](https://api-docs.deepseek.com/quick_start/pricing/).
- **AReaL-Harness (community)** [`0.1.35`](https://github.com/areal-project/AReaL-Harness/commit/f5a5ea56b10d302b41ce6dfa35541c63615c7593) scored 89/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-138), 93/100 on [Kimi-K3](https://arena.frontierharness.org/review/#run-131) and 95/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-132). We checked all 300 action logs. No penalties apply. On 1017, we kept all 100 grades. The cost estimate of $9.23 covers 92 trials with complete counts. It includes ten request retries in one video trial. Kimi cost an estimated $44.18 and 1214 cost $7.85 at the [peak list rate](https://api-docs.deepseek.com/quick_start/pricing/).
- **AGH (community)** `0.1.0` scored 454/500 across five models. It scored 94/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-125), 85/100 on [Muse Spark Open](https://arena.frontierharness.org/review/#run-124), 92/100 on [GLM-5.3](https://arena.frontierharness.org/review/#run-126), 90/100 on [GLM-5.3-Flash](https://arena.frontierharness.org/review/#run-127) and 93/100 on [Kimi-K3](https://arena.frontierharness.org/review/#run-128). One DeepSeek 1017 trial and four Muse trials used Stockfish. The separate [DeepSeek 1214 run](https://arena.frontierharness.org/review/#run-123) scored 95/100 at the [peak list rate](https://api-docs.deepseek.com/quick_start/pricing/). Only Muse and 1214 requested maximum effort. We checked the original AGH event logs for all 600 trials. We omitted seven incomplete token records.
- **Arcus (community)** `0.40.0` passed 455 of 498 graded trials across five models. Two trials had no grade. The harness used `FH_RULES=arena` to block solution searches and game engines. [#90](https://github.com/frontier-harness-eval/arena/pull/90) to [#94](https://github.com/frontier-harness-eval/arena/pull/94)

- **angelX (community)** appears on all five v1.1 model pages and the All models board: `0.2.89-pre.3` on GLM-5.3 and GLM-5.3-Flash, `0.2.87-v6.1` on DeepSeek-V4.1-Flash-1017, `0.2.87-pre.14` on Muse Spark Open, and `0.2.87-pre.9` on Kimi-K3. All six jobs used the [optional engineering prompt](https://github.com/frontier-harness-eval/arena/issues/71) with `engineering_contract=1`. The separate [1214 run](https://arena.frontierharness.org/review/#run-83) used `0.2.11-vision2` and passed 91 of 100 trials. Harbor and the agent logs show 2,083,623 output tokens. Its earlier GLM-5.3-Flash run ([#8](https://github.com/frontier-harness-eval/arena/pull/8)) remains listed as excluded in `submissions.json` and is superseded by [#27](https://github.com/frontier-harness-eval/arena/pull/27). [#26](https://github.com/frontier-harness-eval/arena/pull/26) · [#27](https://github.com/frontier-harness-eval/arena/pull/27) · [#6](https://github.com/frontier-harness-eval/arena/pull/6) · [#17](https://github.com/frontier-harness-eval/arena/pull/17) · [#10](https://github.com/frontier-harness-eval/arena/pull/10)
- **Nomos (community)** `2.4.3+nomos-4.39.1` (OpenCode v2) ran all five v1.1 models and appears on each model page and the All models board. It scored **428/499**. The cost estimate is **$0.2063 per task** and **$0.2405 per pass**. We priced 477 graded trials. Two trials lacked logs and 20 had incomplete token counts. We kept their grades and times. The Muse Spark Open run used `xhigh` reasoning effort. [#20](https://github.com/frontier-harness-eval/arena/pull/20) · [#18](https://github.com/frontier-harness-eval/arena/pull/18) · [#19](https://github.com/frontier-harness-eval/arena/pull/19) · [#21](https://github.com/frontier-harness-eval/arena/pull/21) · [#22](https://github.com/frontier-harness-eval/arena/pull/22)
- **Andorra Code (community)** `0.1.23` ran all five v1.1 models through Harbor CLI (`docker`) and appears on each model page and the All models board. Its GLM-5.3-Flash run used OpenRouter's `particle-ai/nvfp4` provider, its DeepSeek run used the `deepseek-flash` alias, and the harness uses a hosted auxiliary Decision Model for routing decisions. [#32](https://github.com/frontier-harness-eval/arena/pull/32) · [#29](https://github.com/frontier-harness-eval/arena/pull/29) · [#30](https://github.com/frontier-harness-eval/arena/pull/30) · [#37](https://github.com/frontier-harness-eval/arena/pull/37) · [#34](https://github.com/frontier-harness-eval/arena/pull/34)
- **Sweet (community)** `0.2.9` ran DeepSeek-V4.1-Flash-1017 through Fireworks, with the Harbor CLI rather than Runta Evaluations. It appears only on that model's page. [#2](https://github.com/frontier-harness-eval/arena/issues/2)
- **DeepAI Health Expert Work (community)** `0.3.13` scored 93/98 on [GLM-5.3](https://arena.frontierharness.org/review/#run-148). It replaces [version 0.3.1](https://arena.frontierharness.org/review/#source-108). Two environments failed to start. No penalties apply. The extraction timeout kept its failing grade. Its token count was incomplete. The $25.37 estimate covers 97 trials. [#148](https://github.com/frontier-harness-eval/arena/issues/148)
- **Droid (community)** `1.21.1` ran SWE-2.1, a model outside the v1.1 run, at its default effort. It made one attempt per task rather than four, so its 25 trials give a less certain pass rate than four attempts would. SWE-2.1 has its own page and is not part of the All models board. Cognition offers SWE-2.1 only inside Devin, with no public API, and this evaluation reached it through the submitter's own endpoint, so the model behind that endpoint can't be checked independently. Its cost uses the [Devin list price](https://docs.devin.ai/desktop/chat/models) ($2.00 input, $0.20 cached input and $10.00 output per million tokens) rather than Devin's promotional rate. [#16](https://github.com/frontier-harness-eval/arena/pull/16)
- **Flywheel (community)** `0.1.4` ran DeepSeek-V4.1-Flash-1017 on Runta Evaluations through DeepSeek's API, under its `deepseek-flash` alias. It appears only on that model's page. It made one attempt per task rather than four, so its 25 trials give a less certain pass rate than the other harnesses' 100. The alias can't be pinned to the `1017` snapshot from the job alone; Flywheel's own prompt names the model as DeepSeek V4.1 Flash 1017. [#15](https://github.com/frontier-harness-eval/arena/pull/15)
- **Talos (community)** `0.1.20` ran DeepSeek-V4.1-Flash-1017 through DeepSeek's API under the `deepseek-flash` alias (86 scored trials; 14 environment preparation errors excluded). It appears only on that model's page. [#28](https://github.com/frontier-harness-eval/arena/pull/28)
- **hya (community)** `0.67.3-rc.2` scored 450 of 498 across five models. It scored 91/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-120), 83/100 on [GLM-5.3-Flash](https://arena.frontierharness.org/review/#run-104), 93/99 on [GLM-5.3](https://arena.frontierharness.org/review/#run-106), 95/99 on [Kimi-K3](https://arena.frontierharness.org/review/#run-107) and 88/100 on [Muse Spark Open](https://arena.frontierharness.org/review/#run-111). Two trials had no grade. The new job confirms the 1017 model ID and replaces [#86](https://arena.frontierharness.org/review/#run-86). Version `0.67.1` scored 89/100 on the separate [1214 board](https://arena.frontierharness.org/review/#run-95).
- **MindsHub Anton (community)** ran all five v1.1 models. GLM-5.3-Flash has one attempt per task. The other models have four. The [DeepSeek build 2e74aa8bfae3](https://github.com/frontier-harness-eval/arena/issues/74) replaces #46. It passed 85 of 98 graded trials. Two trials had no grade. The separate [DeepSeek 1214 submission](https://arena.frontierharness.org/review/#source-151) is pending. Five passing trials lack their original action logs. [#51](https://github.com/frontier-harness-eval/arena/issues/51) · [#48](https://github.com/frontier-harness-eval/arena/issues/48) · [#60](https://github.com/frontier-harness-eval/arena/issues/60) · [#64](https://github.com/frontier-harness-eval/arena/issues/64)
- **CodeGraff (community)** `v0.302.74.115-runta.4` scored 22/25 on [Kimi-K3](https://arena.frontierharness.org/review/#run-115) and 24/25 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-119). Kimi used Stockfish once. The new DeepSeek run replaces [#117](https://arena.frontierharness.org/review/#source-117). It used a local move checker and ran during [off-peak hours](https://api-docs.deepseek.com/quick_start/pricing/). Seven setup failures had no grade. Each task had one graded attempt.
- **yoyo (community)** [`0.8.0`](https://github.com/yologdev/yoyo-evolve/commit/b2dbc715aaace3087a6339a0eaf2256618df039f) scored 89/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-134). It replaces [version 0.7.1](https://arena.frontierharness.org/review/#run-118), which scored 82/100 after two Stockfish penalties. The new [launcher](https://gist.github.com/yuanhao/8493c2fac821b85338850ecabe3eb241/f5646607526c9eb08c99a1c576841fb5a63bcd76) requested maximum effort. We checked all 2,794 tool calls. No penalties apply. Three of eight trials with timeouts passed. The cost estimate covers 92 trials on 24 tasks. All four `rstan-to-pystan` trials timed out without a final token report.
- **Pawch Agent (community)** `2.7.0` scored 92/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-114). The job used the `deepseek-flash` alias. We used the [DeepSeek model list](https://api-docs.deepseek.com/quick_start/pricing/) for December 22 to identify the version. The verifier passed one trial after the agent timeout. Only the other 99 trials had complete token counts.
- **Suzent (community)** passed 435 of 495 graded trials. All five jobs used general evaluation rules. DeepSeek used `0476e3f237`. The other models used `e4d3dc663b`. In [#80](https://arena.frontierharness.org/review/#run-80), four Muse trials used Stockfish and two used DeepSeek 1214 for transcription. One Kimi trial used Stockfish. [#62](https://github.com/frontier-harness-eval/arena/issues/62), [#63](https://github.com/frontier-harness-eval/arena/issues/63), [#79](https://github.com/frontier-harness-eval/arena/issues/79) to [#81](https://github.com/frontier-harness-eval/arena/issues/81)
- **DwoAgent (community)** `1.0.17` passed 92 of 100 trials on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-82). The job recorded the alias `deepseek-v4.1-flash`. The [Cijing console](https://github.com/frontier-harness-eval/arena/issues/82#issuecomment-7849912815) identifies this alias as 1017. The author withdrew [version 1.0.16](https://github.com/frontier-harness-eval/arena/issues/65).
- **pi-prime (community)** passed 92 of 100 trials on DeepSeek in [#70](https://github.com/frontier-harness-eval/arena/issues/70) and 83 of 100 on GLM-5.3-Flash in [#78](https://arena.frontierharness.org/review/#run-78). One GLM trial used an online copy of the task file to find the fix.
- **Flywork (community)** scored 421/500 across five models. Build `0.4.36-timeout.1` scored 94/100 on [Kimi K3](https://arena.frontierharness.org/review/#run-147). Six setup failures had no grades. We checked all 1,744 tool calls. No penalties apply. The estimated cost of $33.89 covers 99 trials. The verifier passed one extraction trial after a timeout. We kept its grade and duration. The [previous run](https://arena.frontierharness.org/review/#source-76) retains its three Stockfish penalties in the archive. [#147](https://github.com/frontier-harness-eval/arena/issues/147)
  - The same build scored 92/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-146). It replaces [0.4.4](https://arena.frontierharness.org/review/#source-84). Two retries passed after the verifier had given failing grades. We kept both failures. One retry replaced an attempt without a grade. The estimate of $4.10 covers 94 trials. [#146](https://github.com/frontier-harness-eval/arena/issues/146)
  - Version `0.4.2` scored 70/100 on [Muse Spark Open](https://arena.frontierharness.org/review/#run-129). We kept the first grades for two retries. One trial scored zero because a second model read the image. Only 77 trials had complete token counts. The author closed the [earlier Muse Spark Open submission](https://arena.frontierharness.org/review/#source-121). It remains unranked because 20 trials, including 14 passes, had incomplete action logs.
  - Flywork scored 83/100 on [GLM-5.3](https://arena.frontierharness.org/review/#run-110) and 82/100 on [GLM-5.3-Flash](https://arena.frontierharness.org/review/#run-85). Nine of 22 GLM-5.3 trials with timeouts passed.
- **Tianshu-Lyra (community)** scored 98/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-112). Run 14 has 100 new trials. The verifier passed 99, including both timeouts. One trial scored zero because the agent looked up the required CWE number in the NIST database. All four chess trials passed without Stockfish. The [author](https://github.com/frontier-harness-eval/arena/issues/112#issuecomment-8049104289) reported version `1.0.0-eval-tianqin` and maximum effort. Costs use the archived token counts and the [off-peak list rate](https://api-docs.deepseek.com/quick_start/pricing/). The [earlier job](https://arena.frontierharness.org/review/#source-112) remains unranked.
- **Tunc CLI (community)** scored 469/500 across the five pooled models. Version `0.7.26` scored 95/100 on [GLM-5.3-Flash](https://arena.frontierharness.org/review/#run-136) and 98/100 on the separate [DeepSeek 1214 board](https://arena.frontierharness.org/review/#run-137). One GLM trial searched online for the Caffe task and scored zero. We checked 4,038 calls. The logs cut parts of 64 arguments and 324 outputs. Version `0.7.25` scored 91/100 on [GLM-5.3](https://arena.frontierharness.org/review/#run-97), 96/100 on [Kimi-K3](https://arena.frontierharness.org/review/#run-99), 89/100 on [Muse Spark Open](https://arena.frontierharness.org/review/#run-100) and 98/100 on [DeepSeek 1017](https://arena.frontierharness.org/review/#run-102). Two Muse trials used Stockfish and scored zero.
- **arc harness (community)** scored 77/100 on [GLM-5.3-Flash](https://arena.frontierharness.org/review/#run-144). [Version 1.0.0](https://github.com/sabarisv15/arcnave/tree/4435e80493aab16dec9b465ffc7599bb0b9d8cfe) uses OpenCode 2.7.0. One of 78 passes scored zero for Stockfish use. The $2.00 estimate includes reasoning tokens for 91 trials. Nine timeouts lacked complete counts. [#144](https://github.com/frontier-harness-eval/arena/pull/144)
- **Lix CLI (community)** `9.4.2` scored 60/100 on [DeepSeek 1214](https://arena.frontierharness.org/review/#run-149). The verifier passed 63 trials. Two trials searched online for the required CWE. One searched for the video task's exact output fields. All three scored zero. We kept the first grades for all 21 timeouts. The $4.11 estimate uses the [off-peak rate](https://api-docs.deepseek.com/quick_start/pricing/). The author withdrew [#133](https://arena.frontierharness.org/review/#source-133). [#149](https://github.com/frontier-harness-eval/arena/issues/149) A separate [reference run](https://hub.harborframework.com/jobs/4785889e-18d7-482d-9e27-d47959f4ba30) passed 19/25. The local guard blocked five calls before execution. No penalty applies to this run. It has one attempt per task and does not change the ranking.

## Evaluate your own harness

1. Create an evaluation in [Runta Evaluations](https://dashboard.runta.com/evaluations/new). Select the public Harbor dataset `frontier-harness-eval/frontier-harness-eval-lite`, then choose your model provider and model.
2. Select **Custom external agent (Python)** and paste a script that exports your harness as `CustomAgent`. The Arena participation guide includes a working example and a prompt for adapting your own harness. [Participation guide](https://arena.frontierharness.org/participate/)
3. Choose **Smoke evaluation** to test one task. Once it passes, choose **Start evaluation** to run the dataset.
4. When the run finishes, select **Enable public link** under **Public Dashboard link**. Include that link, the harness name and version, and the model in your submission.

### Submissions

To submit by pull request, copy the template to `submissions/<harness>-<version>-<model>.md`, fill it in, and open a PR with one file per run. You can also submit the same details in a GitHub issue. [Submission guide](submissions/) · [File template](submissions/_template.md) · [Open a submission issue](https://github.com/frontier-harness-eval/arena/issues/new?template=harness-submission.yml)

## Methodology

- **Dataset.** Lite v1.0.0 selects 25 tasks from the full benchmark. The published results use the corresponding trials from the v1.1 run. [Harbor dataset](https://hub.harborframework.com/datasets/frontier-harness-eval/frontier-harness-eval-lite)
- **Models.** The original run used maximum effort on GLM-5.3, GLM-5.3-Flash, DeepSeek-V4.1-Flash-1017, Muse Spark Open and Kimi-K3. The All models board pools these five. SWE-2.1 and DeepSeek-V4.1-Flash-1214 have separate pages. Their scores do not affect the pooled results.
- **Trials.** The original 22 configurations each made four attempts per task and model. This gives 11,000 trials across 25 tasks and five models. Submissions add 7,425 trials. Ten community harnesses cover all five pooled models. The others appear on individual model pages.
- **Pass rate.** The [pass rate chart](https://arena.frontierharness.org/#quality) shows adjusted passes divided by scored attempts. For example, 24/25 and 96/100 both give 96.0%. We exclude infrastructure errors without grades. A retry can replace an ungraded attempt. When an attempt already has a grade, keep the first grade and its usage and duration, including for agent timeouts.
- **Model versions.** Use a fixed model ID when a provider changes an alias. Include the provider and run dates. If the version is unclear, supply a job record that identifies it. A trial scores zero if a second model performs part of the task.
- **Model extraction.** In [#82](https://github.com/frontier-harness-eval/arena/issues/82) and [#83](https://github.com/frontier-harness-eval/arena/pull/83), the agents inspected local weights during development. We kept the grades because the available code shows recovery through queries. We found no evidence that the scripts copied the weights into the answer.
- **Prompt settings.** Disclose optional prompts and settings that change agent behavior. An optional prompt alone does not show that an agent searched for an answer. We check the trial logs for evidence.
- **Cost and time per pass.** Average the observed cost or duration for each task, average across tasks, then divide by pass rate. Cost estimates use list prices and reported token usage. Cache hit rate is cached input tokens divided by reported input tokens.

## Use the data

The [results snapshot](leaderboard/data/lite.json) contains the task list, harness versions, model names, and per-trial outcomes, costs, token counts, and durations. The `trial_fields` array names the columns in each trial row. A submitted harness lists its Harbor jobs and the pull requests or issues that submitted them in `submissions`. When its version differs between models, `versions` gives the version for each model. A community submission has `community: true`, and the site shows its name with “(community)”. The static site reads this snapshot directly. [Scoring code](leaderboard/src/lite.js)

## Run the leaderboard locally

Use Node.js 20 or later. The leaderboard has no package dependencies.

```sh
cd leaderboard
npm test
npm start
```

Open [localhost:8080](http://localhost:8080/). The site includes the combined leaderboard, one page per model, the [submission review](http://localhost:8080/review/) and the participation guide.

To refresh the snapshot, run the following from `leaderboard/` with the path to a full dashboard checkout containing `live/live.json` and `snapshot/data/summary.json`.

```sh
npm run data -- /path/to/frontier-harness-eval/dashboard
```

Add each community harness to `leaderboard/data/submissions.json`. Give the public job link for each model. List penalties under `flags` with the trial ID, task, flag code and reason. For a second model, set `flag` to 2 and `category` to `model`. If a job reports partial token totals, list the affected trial IDs in `incompleteUsage`. This keeps the grades and times but omits those counts and costs. Use `excluded` to keep the record of a replaced run. Add the model and its price to the manifest if the original run did not include it. Set `attempts` if a job used fewer than four attempts per task. If a different list rate applies to the entire job, set the rate and source in the run’s `price` field.

For [Workloom #143](https://github.com/frontier-harness-eval/arena/pull/143), the Harbor summary omits the model and token counts. The [saved job](leaderboard/data/submissions/harbor-0394f1ae.json) uses the model and usage from each result and trajectory. We matched the local task checksums to the 25 Lite tasks in [#141](https://github.com/frontier-harness-eval/arena/pull/141). The trajectory lists wrkl 1.0.0 and the adapter lists wrkl-exec 2.0.0. The author tagged the tested build as `wrkl-exec-0.6.0`.

For a Runta link, save the job with `node scripts/snapshot-runta.mjs <link> data/submissions/<file>.json`. Set the run's `snapshot` to the path relative to `data/`. Add `--agent-usage` for jobs that report token counts only in agent logs. The script uses the agent totals or complete Flywork turn records. If a yoyo timeout has no final usage report, the script keeps the grade and omits the cost. For CodeGraff, it checks the model totals against the agent turns. For full jobs, it checks the Lite tasks against the file hashes in `scripts/lite-digests.json`.

For Tianshu-Lyra, check the tool actions and token counts in each `agent/agent_output.zip` archive. Create a JSON object that maps each trial ID to its `token_usage.json` record. Pass this file to the snapshot script with `--lyra-usage <file>`. Input counts include cached tokens. If a new job replaces an unranked job in the same issue, keep the earlier job, reason and penalties under `previous` in the new run.

Run the following command to refresh the community trials from the jobs and snapshots.

```sh
npm run submissions
```

To publish the site, run `npm run build` and upload `dist/` to a static host. The Arena uses `npm run deploy` to build and deploy to Cloudflare Workers. [Deployment workflow](.github/workflows/deploy-arena.yml)
