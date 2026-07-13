# Plan: Add empty Markdown link warning coverage

Historical rehearsal artifact recorded on 2026-07-09. Recheck GitHub before treating this plan as active.

## Goal

Prove empty Markdown link targets are reported as unsafe without changing unrelated link behavior.

## Files

- Modify: `src/markdown-links.js`
- Modify: `test/markdown-links.test.js`

## Steps

1. Add a focused test that expects `[empty]()` to be returned by `findUnsafeMarkdownLinks`.
2. Keep the existing `javascript:` unsafe-link test passing.
3. If the new test exposes that empty targets are not parsed, make the smallest parser change that preserves existing results.
4. Run `npm test`.
5. Write `implementation.md`.

## Verification

- `npm test`

## Human Gate

Implementation must wait until the human adds `loop:plan-approved` for the recorded plan revision.
