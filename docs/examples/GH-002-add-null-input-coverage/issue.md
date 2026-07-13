# Issue: GH-002 Add null Markdown input coverage

## Labels

- needs:triage

## Problem

The Markdown link checker safely ignores non-string input, but the tests cover `undefined` and not `null`. The workshop needs a focused example showing how the manager classifies small test-only work after checking the implementation.

## Desired Outcome

Add regression coverage proving that `null` input produces no links or unsafe links.

## Acceptance Criteria

- `findMarkdownLinks(null)` returns `[]`.
- `findUnsafeMarkdownLinks(null)` returns `[]`.
- Existing empty-string and `undefined` behavior still passes.
- `npm test` passes.
