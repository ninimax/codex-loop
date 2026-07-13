# Codex Scheduled Automations

The workshop uses two different scheduling models: a standalone manager and scheduled work in one existing worker task. Current Codex behavior is documented in [Scheduled tasks](https://developers.openai.com/codex/app/automations) and [Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees).

## Prerequisites

- Node.js 22 or newer
- Git with a configured author name and email
- An authorized GitHub connector, preferred for unattended runs, or authenticated GitHub CLI access
- Codex with access to this repository
- The showcase published on the repository default branch
- A clean checkout

Run the local preflight:

```bash
npm ci
npm test
git config --get user.name
git config --get user.email
```

Use a privacy-safe GitHub noreply email when desired. For GitHub CLI mode and reproducible label setup, also run:

```bash
gh auth status
bash scripts/setup-workshop-labels.sh
```

Connector-only setups can create the same labels manually.

Scheduled runs cannot answer an interactive command-approval prompt. Prefer an authorized GitHub connector. If using `gh`, pre-approve only the narrowly scoped issue and timeline read, issue and label edit, marker-comment read/update, and PR list/view operations used by these skills. Test each prompt manually with the same permissions before enabling its schedule. Keep the computer on and the desktop app running for local scheduled work.

Revision-bound approvals require access to issue label events. When the connector does not expose the issue timeline, authorize the read-only `gh api repos/<owner>/<repo>/issues/<issue>/events --paginate` operation even if other GitHub work uses the connector.

## Manager Loop

- Type: standalone scheduled task
- Project: this repository
- Environment: worktree
- Cadence for workshop: every 15 minutes
- Cadence for normal use: daily
- Prompt file: `.github/codex/prompts/manager-loop.md`
- Default mode: DRY-RUN

Standalone runs are appropriate because each manager run reconstructs state from GitHub and does not retain local artifacts.

Prompt:

```text
$backlog-manager

Run the manager loop for this repository.

Default to DRY-RUN unless the human explicitly approved apply mode. Inspect open GitHub Issues and repository evidence, replace conflicting risk/type/routing labels, and update one Agent Assessment marker comment per issue.
```

## Worker Loop

Do not create the worker as a standalone scheduled task. Standalone runs start new tasks and do not reliably return to the issue-bound task, worktree, branch, and local owner token.

1. Open one new Codex task for this repository in Worktree mode from the default branch.
2. Run `.github/codex/prompts/loop-watcher.md` manually once.
3. Confirm the task uses the expected worktree and produces an idempotent result.
4. Schedule work from that existing task every 15 minutes.
5. Keep this worker task active until its issue reaches PR handoff; never reuse its issue branch for another issue.

Prompt:

```text
$github-loop-runner

Run the worker loop for this repository from this existing task and worktree.

Resume the loop:active issue before claiming the first issue in the manager-authorized, oldest-eligible queue. Bind this task to the first issue branch it creates, stop at human gates, require verifier review, and never push or create a PR from a scheduled turn.
```

The worker uses GitHub labels and marker comments as live authority. Its task, plan, implementation, and review files are committed on `codex-gh-<number>-<slug>`.

## Manual PR Handoff

After verifier approval:

1. The scheduled worker stops.
2. A human reviews the evidence and adds `loop:pr-approved`.
3. The human manually invokes `$create-github-pr` in the same worker task.
4. The PR skill reruns tests, reuses an existing PR when present, or pushes and creates one draft PR.
5. The human pauses the schedule and archives the issue-bound task. The next issue starts in a fresh default-branch Worktree task.

This keeps network mutation and release authority out of unattended scheduled turns.

## Expected Results

Manager runs report or apply one canonical assessment and exclusive risk, type, and routing labels without replacing worker state. Worker runs either advance one phase or report the unchanged human gate without creating duplicate files or comments.

## Offline Mode

- Manager intake: `docs/examples/GH-002-add-null-input-coverage/issue.md`
- Worker planning gate: `docs/examples/GH-003-add-link-report-output/`
- Completed evidence: `docs/examples/GH-001-check-markdown-links/`

Use `docs/loop-state.md` only for these offline examples.

## Cleanup

Pause both schedules after the workshop. Archive the worker task only after its worktree changes are committed, handed off, or intentionally discarded.
