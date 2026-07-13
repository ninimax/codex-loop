# Codex Loop Engineering Showcase

This repository is a small, public-demo-safe workshop project for showing loop engineering with Codex, GitHub Issues, GitHub Actions, repo-scoped skills, a verifier agent, and durable state.

The showcase uses two bounded loops:

```text
Manager loop
  -> scheduled automation
  -> backlog-manager skill
  -> classifies GitHub Issues
  -> writes Agent Assessment
  -> grants or withholds agent:ready

Worker loop
  -> scheduled work in one persistent Codex task per issue
  -> github-loop-runner skill
  -> claims one risk:low + agent:ready issue
  -> creates loop artifacts
  -> implements one tiny repo utility
  -> tests, verifies, and prepares pull request handoff
```

## What This Demonstrates

- **Automations:** a standalone manager discovers work; scheduled work in one issue-bound worker task resumes the active issue.
- **Worktrees:** each worker task keeps one associated worktree so artifacts and implementation survive between runs.
- **Skills:** the demo uses `backlog-manager`, `github-loop-runner`, and the manually gated `create-github-pr` handoff skill.
- **Plugins/connectors:** live mode can use a GitHub connector or the GitHub CLI; offline mode uses sample issue files.
- **Subagents:** `.codex/agents/verifier.toml` defines a read-only maker/checker review role.
- **State:** GitHub labels and marker comments are authoritative in live mode; issue-branch artifacts provide reviewable evidence.

## Run Locally

```bash
npm ci
npm test
```

Use Node.js 22 or newer. This project has no runtime dependencies. The example utility is intentionally tiny so workshop attention stays on the loop.

## Demo Script

Follow [the workshop script](docs/workshop-script.md) for a 20-30 minute hands-on walkthrough. Live setup is documented in [the automation guide](docs/automation/codex-scheduled-automation.md).

## Label Protocol

Use labels as permissions:

- `needs:triage` means the manager loop should classify the issue.
- `risk:low` means the issue is small and reversible.
- `risk:high` means the issue needs human-led work.
- `type:feature`, `type:bug`, `type:docs`, `type:test`, `type:refactor`, or `type:chore` describe the work.
- `agent:ready` means the worker loop may pick up the issue.
- `needs:human` means the loop must stop and ask a specific question.
- `loop:active` means an active claim exists; the marked owner token identifies its worker task.
- `loop:plan-approved` means implementation may start for the recorded plan revision.
- `loop:pr-approved` means a human permits manual handoff for the recorded reviewed revision.
- `loop:done` means no more automation work is needed.

Approval labels are revision-bound through GitHub event IDs. The worker removes stale approvals whenever it records a newer plan, implementation, or review checkpoint.

## Project Layout

```text
.codex/agents/                 Verifier agent definition
.codex/skills/                 Repo-scoped manager and worker skills
.github/                       GitHub issue, PR, and Actions setup
docs/automation/               Codex automation setup and prompts
docs/examples/                 Offline demo artifacts at multiple phases
docs/loops/                    Live artifacts committed on issue branches
docs/loop-cards.md             Manager and worker job boundaries
docs/loop-engineering.md       Workshop guide
docs/loop-state.md             Offline state and rehearsal history
docs/workshop-script.md        Hands-on facilitation script
src/                           Tiny Markdown link checker
test/                          Node test runner tests
scripts/                       Reproducible workshop setup helpers
```

## Public Demo Safety

Keep this repository generic. Do not add private URLs, credentials, customer names, proprietary project names, or copied private code.
