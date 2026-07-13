$github-loop-runner

Run the worker loop for this repository.

This prompt must be scheduled from one existing Codex task in Worktree mode so every run returns to the same task and worktree. Resume its `loop:active` issue before claiming the first issue in the fixed oldest-eligible queue. Bind this task to the first issue branch it creates and never claim a second issue from that branch. Stop at human gates instead of guessing, require the `verifier` subagent, and run `npm test` before reporting implementation success. Never push or create a pull request from a scheduled turn; report the exact manual handoff after `loop:pr-approved` is present.
