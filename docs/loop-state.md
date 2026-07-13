# Loop State

This file records offline teaching state and historical rehearsals. Live GitHub Issues are authoritative through labels, one Agent Assessment marker comment, one Worker Progress marker comment, and tracked issue-branch artifacts.

## Offline Examples

| Issue | Title | Manager Status | Worker Phase | Human Gate | Next Action | Last Updated |
| ----- | ----- | -------------- | ------------ | ---------- | ----------- | ------------ |
| GH-001 | Add a Markdown link checker | risk:low, type:feature, agent:ready | reviewed | none | verifier-approved historical example | 2026-07-08 |
| GH-002 | Add null Markdown input coverage | needs:triage | not started | none | manager classification | 2026-07-13 |
| GH-003 | Add Markdown link report output | risk:low, type:feature, agent:ready | planning | plan approval required | wait for `loop:plan-approved` | 2026-07-08 |

## Live Rehearsal History

| Issue | Last Observed State | Gate | Recorded Next Action | Last Observed |
| ----- | ------------------- | ---- | -------------------- | ------------- |
| GH-001 Add empty Markdown link warning coverage | risk:low, type:test, agent:ready; planning | plan approval required | recheck GitHub before resuming the live issue | 2026-07-09 |

Historical rows are not permission to resume live work.

The 2026-07-09 rehearsal artifacts are archived under `docs/examples/rehearsal-2026-07-09-GH-001-empty-link-warning/`.

## Status Values

- `needs:triage`: manager classification required
- `agent:ready`: manager permits worker selection
- `loop:active`: an active claim exists; the Worker Progress owner token identifies its task
- `planning`: task and plan committed; approval pending
- `implementing`: approved plan is being implemented
- `reviewing`: verifier is checking an implementation commit
- `needs:human`: progress denied until a human answers
- `loop:done`: worker handoff complete
