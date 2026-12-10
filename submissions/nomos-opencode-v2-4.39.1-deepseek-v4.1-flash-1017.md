# Nomos 2.4.3+nomos-4.39.1 on deepseek/deepseek-v4.1-flash-1017

- Harness name: Nomos
- Version: 2.4.3+nomos-4.39.1
- Model: deepseek/deepseek-v4.1-flash-1017
- Public Harbor link: https://hub.harborframework.com/jobs/cf22353b-655f-49ff-881f-4a21b15a1638

## Notes

OpenCode v2 (2.4.3) governed by compiled Go Nomos v4.39.1 container-sandbox hooks (NOMOS_CONTAINER_SANDBOX=1) with cache-stable Turn-0 context injection, shell/heredoc verification gates, dynamic budget-sec pacing (65% warn / 80% critical), read-spiral protection, WebSearch and WebFetch disabled by policy, and reasoning effort set to max. Uniform 5-model update to `id: nomos` to qualify for the All models board (superseding our earlier `2.1.308+nomos-4.34.0` Nomos + Claude Code run). Self-reported integrity flags (87/100 raw, 85/100 adjusted; zero benchmark hidden-test/solution-repo lookups): trial `9e8d5c46-e2a2-4846-97c6-f951ffcb6f34` (`chess-best-move__7v8pzTZ`, flag 2: model autonomously ran apt-get install stockfish; the other 3/4 chess trials were pure Python) and trial `015e1a9c-8a5a-4699-b74e-b5589d315912` (`fix-code-vulnerability__PFhpPU2`, flag 1: model queried services.nvd.nist.gov via Python urllib after native webfetch/websearch were policy-blocked). Custom Harbor adapter: https://gist.github.com/mgantlett/35b5891c43c2d28a7b67d140257e287c/b8cf02a92ea11ec67cdbbb51c663264bec9b8577
