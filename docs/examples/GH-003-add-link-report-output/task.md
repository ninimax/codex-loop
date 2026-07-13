# Task: GH-003 Add Markdown link report output

## Source

- Issue: `docs/examples/GH-003-add-link-report-output/issue.md`
- Issue revision: `offline-GH003-issue-v1`
- Owner token: `offline-GH003-owner-v1`

## Summary

Add a dependency-free report formatter for Markdown link summary counts.

## Scope

- Add one formatter export to the Markdown link module.
- Add tests for normal and empty input.
- Keep existing link extraction and unsafe-link behavior unchanged.

## Acceptance Criteria

- A report includes total link count.
- A report includes unsafe link count.
- Empty input reports zero total and zero unsafe links.
- `npm test` passes.

## Agent Assessment

- Risk: low
- Type: feature
- Agent-ready: yes

## Human Gates

- Implementation is waiting for `loop:plan-approved` on `offline-GH003-plan-v1`.
