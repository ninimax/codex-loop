# Issue: GH-003 Add Markdown link report output

## Labels

- risk:low
- type:feature
- agent:ready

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

Risk: low
Type: feature
Agent-ready: yes

Reason: Small isolated formatter with clear acceptance criteria and `npm test` verification.
