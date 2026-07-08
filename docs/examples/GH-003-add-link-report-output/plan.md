# Plan: Add Markdown link report output

## Goal

Add a small formatter that makes Markdown link summary counts easy to read during the workshop.

## Files

- Modify: `src/markdown-links.js`
- Modify: `test/markdown-links.test.js`

## Steps

1. Add `formatMarkdownLinkReport(markdown)` using `summarizeMarkdownLinks(markdown)`.
2. Return a stable sentence containing total and unsafe counts.
3. Add a test for Markdown containing one safe link and one unsafe link.
4. Add a test for empty input.
5. Run `npm test`.
6. Write `implementation.md`.

## Verification

- `npm test`

## Human Gate

Implementation must wait until the issue receives `loop:plan-approved` or the human explicitly approves this plan.
