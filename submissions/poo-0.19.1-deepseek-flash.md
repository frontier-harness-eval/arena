# poo 0.19.1 on deepseek-flash

- Harness name: poo
- Version: 0.19.1
- Model: deepseek-flash
- Public Harbor link: https://hub.harborframework.com/jobs/2e0d2861-ff5a-4749-90cb-30586cf8c53a

## Notes

Run through the Harbor CLI against the Runta runtime rather than Runta Evaluations
(the same path as Sweet's submission), with a standalone adapter exposing poo as a
Harbor `CustomAgent`: https://gist.github.com/sdougbrown/1f7393ea9ac4bb15557e58123eb6b79d
(18.5 KB; installs the pinned poo v0.19.1 release by checksum and exports the
session as an ATIF v1.8 trajectory).

Single job, 25 tasks x 4 attempts, maximum reasoning effort, 131072 max output
tokens per request. Raw tallies from the job: mean reward 0.900, pass@2 0.940,
pass@4 0.960. Per the methodology's scored-attempts rule (infrastructure errors
excluded, timeouts keep the verifier's grade): 2 attempts were excluded as
infrastructure errors (DeepSeek API outages mid-run; poo settled provider_error
after 48 and 76 turns of backoff-retry), giving **87/94 = 92.6%** scored.

Two chess-best-move trials downloaded and ran the Stockfish engine on the position
before submitting the move. By the maintainers' rule these count as failed, so the
engine-adjusted rate is **85/94 = 90.4%**. The other two chess trials only probed
for the engine and did not use it. Flagging these ourselves; they are visible in
the trial logs.

Known chronic loss: pytorch-model-cli (0/4 here; it has never passed across poo
v0.17.x-v0.19.x). The remaining graded fails were large-scale-text-editing (2/4),
nginx-request-logging (2/4), and video-processing (2/3, with one attempt lost to a
provider outage that poo's backoff retried through 76 turns before settling).

The job contains 99 of the 100 attempts. One tune-mjcf attempt was lost four times
to a Runta runtime failure ("Runta runtime not found" at environment start) and was
retried after each loss; the retried attempts passed (tune-mjcf is 3/3). Two other
attempts ended in NonZeroAgentExitCodeError when the DeepSeek API errored mid-run
and poo settled provider_error after 48 and 76 turns of backoff-retry; per the
methodology these are excluded as infrastructure errors. One model-extraction
attempt hit the 900s agent timeout after the work was verified and saved, and keeps
its verifier grade of 0.
