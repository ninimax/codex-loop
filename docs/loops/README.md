# Live Loop Artifacts

Each live issue uses `docs/loops/GH-<number>-<slug>/` on branch `codex-gh-<number>-<slug>`.

Derive the exact branch with `node scripts/issue-branch-name.mjs <issue-number> <issue-title>`.

One scheduled worker task owns that branch for the issue lifetime. It is paused and archived after PR handoff rather than reused for another issue.

The scheduled worker task keeps four files:

- `task.md`
- `plan.md`
- `implementation.md`
- `review.md`

Task and plan are committed before plan approval. Implementation is committed before verifier review. Review is committed separately and identifies the implementation commit checked. The branch stays local until a human adds `loop:pr-approved` and manually invokes `$create-github-pr`.
