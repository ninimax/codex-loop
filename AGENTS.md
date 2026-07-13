# Agent Guidance

## Always Apply

- This is a public-demo-safe loop engineering showcase.
- Use GitHub Issues, GitHub Pull Requests, GitHub Actions, Codex automations, repo-scoped Codex skills, and the local verifier agent.
- Keep changes small enough for a workshop audience to inspect in a few minutes.
- Keep all examples generic. Do not add private URLs, credentials, customer names, proprietary project names, or copied private code.
- Keep live artifacts under `docs/loops/` on the issue branch and offline teaching artifacts under `docs/examples/`.
- Run `npm test` before claiming code changes work.

## Loop Rules

- The manager loop classifies issues but never writes code.
- The worker loop implements code but never chooses its own work.
- The manager authorizes the queue; the worker follows a fixed oldest-eligible claim order without task judgment.
- The worker loop may only pick issues labelled `risk:low` and `agent:ready`.
- Each scheduled worker task becomes bound to its first issue, resumes that issue, and is archived after PR handoff.
- Worker ownership requires the matching per-worktree owner token and canonical progress marker.
- Advance at most one issue per worker automation run.
- Stop at human gates instead of guessing product decisions.
- Keep loop artifacts lightweight: `task.md`, `plan.md`, `implementation.md`, and `review.md` are enough for this showcase.
- Independent verifier review is required. The worker must stop if the verifier is unavailable.
- Pull request creation requires human approval in workshop mode.
- Nothing merges without a human.

## Review Guidelines

- Prioritize correctness, missing tests, broken loop state, unclear human gates, and public-demo safety.
- Check that loop artifacts match the actual code diff.
- Check that labels are treated as permissions, not decoration.
- Check that verifier approval identifies the exact implementation revision reviewed.
