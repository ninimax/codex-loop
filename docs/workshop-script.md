# Workshop Script

Use this script for a 20-30 minute hands-on loop engineering walkthrough.

## Goal

Show that loop engineering is a small operating system around coding agents:

- a manager loop finds and routes safe work
- a worker loop advances one approved task
- a verifier checks the result
- durable state records what happened
- human gates stop the loop before product or release decisions

## Setup

- Start from a clean checkout.
- Confirm `npm test` passes.
- Open the repository in Codex.
- Keep GitHub available if possible; otherwise use the sample files under `docs/examples/`.

## Flow

### 1. Frame The Loop

Open `docs/loop-engineering.md`.

Explain the six pieces:

- automations
- worktrees
- skills
- plugins or connectors
- subagents
- durable state

Then open `docs/loop-cards.md` and make the job boundaries explicit: the manager routes work, the worker implements work, and the verifier reviews work.

### 2. Show The Manager Loop

Open `.codex/skills/backlog-manager/SKILL.md`.

Use `docs/examples/GH-002-add-empty-link-warning/issue.md` as the offline intake example. Ask the audience what labels should be applied before comparing with the expected manager output.

Expected result:

- `risk:low`
- `type:test`
- `agent:ready`

Point out that `agent:ready` is a permission grant, not a status update.

### 3. Show The Human Gate

Open `docs/examples/GH-003-add-link-report-output/plan.md`.

Explain that a worker loop should stop here until the human approves the plan or the issue receives `loop:plan-approved`.

This is the core safety lesson: a good loop pauses when the next step needs judgment.

### 4. Show Worktree Isolation

Create a worker checkout for the planned task:

```bash
git worktree add ../codex-loop-gh-003 -b codex-gh-003
git worktree list
```

Explain that the main checkout remains the control plane while the worker checkout owns the implementation diff.

### 5. Show The Worker Loop

Open `.codex/skills/github-loop-runner/SKILL.md`.

Walk through the artifact order:

```text
task.md -> plan.md -> implementation.md -> review.md
```

Then open `docs/examples/GH-001-check-markdown-links/` and show the completed example.

### 6. Verify The Code

Run:

```bash
npm test
```

Open `.codex/agents/verifier.toml` and explain the maker/checker split.

### 7. Close With The Handoff

Open `.github/pull_request_template.md`.

Explain that the loop prepares a PR handoff, but humans still approve push, PR creation, review, and merge.

## Success Criteria

The audience should leave understanding:

- why labels are permissions
- why a worker loop must not choose its own task
- why durable files matter between runs
- why worktrees make parallel agent work practical
- why verifier review is necessary but not a replacement for human ownership
