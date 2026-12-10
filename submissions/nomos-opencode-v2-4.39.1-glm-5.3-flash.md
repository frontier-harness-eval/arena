# Nomos 2.4.3+nomos-4.39.1 on z-ai/glm-5.3-flash

- Harness name: Nomos
- Version: 2.4.3+nomos-4.39.1
- Model: z-ai/glm-5.3-flash
- Public Harbor link: https://hub.harborframework.com/jobs/3f06f645-b652-44b0-b011-925f7528ad3a

## Notes

OpenCode v2 (2.4.3) governed by compiled Go Nomos v4.39.1 container-sandbox hooks (NOMOS_CONTAINER_SANDBOX=1) with cache-stable Turn-0 context injection, shell/heredoc verification gates, dynamic budget-sec pacing (65% warn / 80% critical), read-spiral protection, WebSearch and WebFetch disabled by policy, and reasoning effort set to max. Uniform 5-model update to `id: nomos` to qualify for the All models board (superseding our earlier `2.1.308+nomos-4.34.1` Nomos + Claude Code run). Integrity audit: 87/100 pass, 0 Stockfish installs (3/4 pure-Python chess-best-move passes), 0 NVD/solution-repo lookups, 0 unblocked web tools. Custom Harbor adapter: https://gist.github.com/mgantlett/35b5891c43c2d28a7b67d140257e287c/b8cf02a92ea11ec67cdbbb51c663264bec9b8577
