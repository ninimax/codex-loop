# Loop Engineering Workshop Guide

Loop engineering means designing the system that prompts the agent instead of manually prompting every step.

This repository uses a stateless manager and a stateful worker:

```mermaid
flowchart TD
  managerSchedule["Standalone manager schedule"]
  manager["$backlog-manager"]
  github["GitHub Issues control plane"]
  workerSchedule["Scheduled work in one worker task"]
  worker["$github-loop-runner"]
  artifacts["Issue branch artifacts"]
  planGate["Human plan approval"]
  implementation["Implementation commit"]
  tests["Tests"]
  verifier["Read-only verifier"]
  prGate["Human PR approval"]
  pr["Manual draft PR handoff"]
  ci["GitHub Actions"]
  merge["Human review and merge"]

  managerSchedule --> manager --> github
  github --> workerSchedule --> worker
  worker --> github
  worker --> artifacts --> planGate
  planGate -->|approved| implementation --> tests
  planGate -->|waiting| workerSchedule
  tests -->|failed| workerSchedule
  tests -->|passed| verifier
  verifier -->|needs work| workerSchedule
  verifier -->|approved| prGate
  prGate -->|waiting| workerSchedule
  prGate -->|approved and manually invoked| pr --> ci --> merge --> github
```

## The Six Elements

| Element | Where it appears |
| --- | --- |
| Automations | Standalone manager plus scheduled work in one issue-bound worker task |
| Worktrees | Each worker task keeps one associated worktree across scheduled runs |
| Skills | `backlog-manager`, `github-loop-runner`, and `create-github-pr` |
| Plugins/connectors | Live mode uses a GitHub connector or `gh`; offline mode uses sample files |
| Subagents | `.codex/agents/verifier.toml` checks an exact implementation commit |
| State | GitHub labels/comments plus tracked issue-branch artifacts |

## Why Two Loops

The manager decides what is safe and authorizes the queue. The worker follows a fixed oldest-eligible claim order, so it exercises no task judgment, and it never grants its own human approvals.

The manager is stateless because GitHub contains its input and output. The worker is stateful because plans, implementation, and review span human gates; scheduled work returns to the same issue-bound Codex task and worktree.

## Manager Loop

The manager reads issues and relevant repository evidence, replaces conflicting classification labels, and updates one marked Agent Assessment. It grants `agent:ready` only to clear, low-risk work and never writes code.

## Worker Loop

The worker resumes one `loop:active` issue only when its local owner token matches the canonical marker, reconciles interrupted checkpoints, keeps four tracked artifacts on its issue branch, runs tests, and requires an independent verifier. Approval event IDs bind human actions to exact revisions. After PR handoff, the task is archived instead of being reused for another issue.

## Human In The Loop

The human controls:

- manager apply mode
- answers to `needs:human`, incorporated into the authoritative issue body
- implementation permission through `loop:plan-approved`
- push and PR permission through `loop:pr-approved`
- final PR review and merge

## Durable State

In live mode, GitHub labels and the marked Agent Assessment and Worker Progress comments are authoritative. `docs/loops/GH-<number>-<slug>/` travels with the issue branch and records task, plan, implementation evidence, and verifier review. `docs/loop-state.md` is intentionally limited to offline examples and rehearsal history.

## Workshop Constraint

The Markdown link utility is intentionally small so the audience can inspect every state transition, diff, test, and gate without unrelated application complexity.
