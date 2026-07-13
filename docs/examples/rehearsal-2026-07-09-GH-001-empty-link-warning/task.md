# Task: GH-001 Add empty Markdown link warning coverage

Historical rehearsal artifact recorded on 2026-07-09. Recheck GitHub before treating this file as current permission or state.

## Source

- Issue: https://github.com/ninimax/codex-loop/issues/1
- Agent Assessment: https://github.com/ninimax/codex-loop/issues/1#issuecomment-4926093069

## Summary

Add focused coverage proving that empty Markdown link targets are reported as unsafe.

## Scope

- Add a test for `[empty]()` through `findUnsafeMarkdownLinks`.
- Keep existing unsafe `javascript:` behavior covered.
- Keep any parser adjustment minimal and dependency-free if the acceptance test exposes a gap.

## Acceptance Criteria

- `[empty]()` is reported by `findUnsafeMarkdownLinks`.
- Existing unsafe `javascript:` behavior still passes.
- `npm test` passes.

## Agent Assessment

- Risk: low
- Type: test
- Agent-ready: yes

## Human Gates

- Implementation was waiting for `loop:plan-approved` when this rehearsal stopped.
