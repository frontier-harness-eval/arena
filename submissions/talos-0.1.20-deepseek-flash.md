# Talos 0.1.20 on deepseek-flash

- Harness name: Talos
- Version: 0.1.20
- Model: deepseek-flash
- Public dashboard link (Harbor Hub): https://hub.harborframework.com/jobs/2625946a-ed72-4043-ad4d-38cc584efde3
- X account (optional):

## Notes

The job used the DeepSeek API's `deepseek-flash` alias, reasoning effort `max`, and a maximum output of 131,072 tokens. The alias alone does not pin a model snapshot. It ran FrontierHarness Eval Lite v1.0.0 with four attempts per task and concurrency four, using the Talos v0.1.20 release binary and the [Arena adapter and benchmark configuration at `f9ae8ca1`](https://github.com/apilots/talos/tree/f9ae8ca1fa1e92e93b5102c08234a657af890c29). Memory reflection was disabled.

All 100 attempts are included. Fourteen failed before the agent could run: ten Runtime readiness timeouts and four Docker image pull failures. The remaining errors and all verifier results are retained in the job. Please apply Arena's scoring and review rules to the original records.
