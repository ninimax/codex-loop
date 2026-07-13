# Workshop Script

Use this script for a 20-30 minute hands-on loop engineering walkthrough.

## Goal

Show a stateless manager, a resumable worker, independent verification, durable evidence, and explicit human authority.

## Setup

1. Start from a clean checkout of the repository default branch.
2. Run `npm ci` and `npm test` with Node.js 22 or newer.
3. Confirm GitHub access with a connector or `gh auth status`.
4. If `gh auth status` succeeds, create the labels with `bash scripts/setup-workshop-labels.sh`. With connector-only access, create the same labels through the connector or GitHub UI.
5. Open the repository in Codex.

If GitHub is unavailable, use the sample files under `docs/examples/`.

## Flow

### 1. Frame The Loop

Open `docs/loop-engineering.md`, then `docs/loop-cards.md`. Identify the standalone manager, same-task worker heartbeat, verifier, GitHub control plane, and human gates.

### 2. Show The Manager Loop

Open `.codex/skills/backlog-manager/SKILL.md`.

Use `docs/examples/GH-002-add-null-input-coverage/issue.md` as offline intake. Ask the audience to classify it before revealing:

- `risk:low`
- `type:test`
- `agent:ready`

Point out that `agent:ready` is permission and that the manager must verify the issue premise against the repository.

For a live walkthrough, bootstrap the queue before starting the worker:

1. Create one issue from `.github/ISSUE_TEMPLATE/feature.yml` using `docs/examples/GH-002-add-null-input-coverage/issue.md` and confirm it starts with `needs:triage`.
2. Run `$backlog-manager` in DRY-RUN and inspect the exact repository evidence, issue revision fingerprint, label replacements, and marked Agent Assessment it proposes.
3. Have a human explicitly approve APPLY mode, rerun the manager, and read back the issue.
4. Confirm it has exactly `risk:low`, `type:test`, and `agent:ready`, has no denying label, and contains one Agent Assessment marker comment.

Do not start a live worker without this confirmed eligible issue. If you do not want to mutate GitHub, keep the rest of the walkthrough offline.

### 3. Show The Human Gate

Open `docs/examples/GH-003-add-link-report-output/issue.md` and `plan.md`. The offline Worker Progress comment records `offline-GH003-plan-v1`; approval is represented by adding `loop:plan-approved` to that sample issue only after reviewing the matching plan. In live mode, the worker also records the label event ID so an old or racing label cannot approve a newer revision.

### 4. Show Resumable Worktree Isolation

Create one Codex worker task in Worktree mode from the default branch. Run `.github/codex/prompts/loop-watcher.md` manually, then schedule work from that existing task.

Run `git worktree list` to show that the task owns an isolated checkout. Explain that subsequent scheduled runs return to this task and worktree, approvals are invalidated when revisions change, and the task is archived after its one issue reaches PR handoff.

### 5. Show The Worker Loop

Open `.codex/skills/github-loop-runner/SKILL.md` and follow the evidence chain:

```text
task.md -> plan.md -> implementation.md -> review.md
```

Show `docs/examples/GH-001-check-markdown-links/` as historical verifier-approved implementation evidence. It predates the current PR-handoff protocol; contrast it with the plan-gated GH-003 example.

### 6. Verify The Code

Run `npm test`. Open `.codex/agents/verifier.toml` and show that approval identifies the implementation commit reviewed.

### 7. Close With The Handoff

Open `.github/pull_request_template.md` and `.codex/skills/create-github-pr/SKILL.md`.

Explain that the scheduled worker stops after review. A human adds `loop:pr-approved` and manually invokes the PR skill; nothing merges without human review.

## Success Criteria

The audience should leave understanding:

- why labels are permissions
- why the manager authorizes work while the worker follows a deterministic oldest-eligible queue and grants no approvals
- why state must survive human gates
- why one task-associated worktree makes scheduled work resumable
- why verifier approval must name an exact revision
- why the loop stops before external release actions
