# Issue: GH-002 Add empty Markdown link warning coverage

## Labels

- needs:triage

## Problem

The Markdown link checker treats empty link targets as unsafe, but the workshop does not have a focused example showing how the manager loop classifies small test-only work.

## Desired Outcome

Add test coverage proving that empty Markdown link targets are reported as unsafe.

## Acceptance Criteria

- `[empty]()` is reported by `findUnsafeMarkdownLinks`.
- Existing unsafe `javascript:` behavior still passes.
- `npm test` passes.
