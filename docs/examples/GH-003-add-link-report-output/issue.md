# Issue: GH-003 Add Markdown link report output

## Labels

- risk:low
- type:feature
- agent:ready
- loop:active

## Problem

The workshop needs a small worker-loop task that reaches the plan approval gate before implementation starts.

## Desired Outcome

Add a small formatter that turns Markdown link summary counts into a human-readable report string.

## Acceptance Criteria

- A report includes total link count.
- A report includes unsafe link count.
- Empty input reports zero total and zero unsafe links.
- `npm test` passes.

## Agent Assessment

<!-- codex-loop:agent-assessment -->

Issue revision: offline-GH003-issue-v1
Risk: low
Type: feature
Agent-ready: yes

Reason: Small isolated formatter with clear acceptance criteria and `npm test` verification.

## Worker Progress Comment

<!-- codex-loop:worker-progress -->

Phase: planning
Branch: offline-example
Owner token: offline-GH003-owner-v1
Issue revision: offline-GH003-issue-v1
Plan revision: offline-GH003-plan-v1
Plan approval event: pending
Implementation revision: pending
Reviewed revision: pending
Review artifact revision: pending
PR approval event: pending
Consecutive failed runs: 0
Gate: loop:plan-approved
Pull request: pending
