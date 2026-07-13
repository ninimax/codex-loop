---
name: github-loop-runner
description: Orchestrate one worker loop for a safe GitHub Issue using durable artifacts, tests, human gates, and verifier review. Use from Codex scheduled work or when asked to advance the worker loop.
---

# GitHub Loop Runner

Run the worker loop. This skill turns one manager-approved issue into a verified pull request handoff.

## Execution Model

Schedule this skill from one existing Codex task in Worktree mode. Every scheduled run must return to that same task and associated worktree. Do not configure the worker as a standalone scheduled task.

Start the task from a clean default branch. After it creates its first `codex-gh-<number>-<slug>` branch, the task is permanently bound to that issue. Pause and archive it after PR handoff; create a fresh default-branch Worktree task for the next issue.

GitHub labels and marker comments are authoritative in live mode. Files under `docs/loops/GH-<number>-<slug>/` are tracked evidence on the issue branch. `docs/loop-state.md` is for offline examples and rehearsal history only.

The owner token is a random public identifier for contention detection, never a credential.

## Permission Contract

An issue is eligible only when it is open and has both:

- `risk:low`
- `agent:ready`

It is ineligible when it has any of:

- `needs:triage`
- `risk:high`
- `needs:human`
- `loop:done`

Human-owned permissions:

- `loop:plan-approved`: implementation may start for the plan revision recorded in the worker progress comment
- `loop:pr-approved`: a human permits handoff for the reviewed revision recorded in the worker progress comment

An approval is valid only when its recorded GitHub label event is bound to the matching revision. The worker never adds approval labels, but it removes stale or consumed approvals before publishing each new checkpoint.

Worker-owned state:

- `loop:active`: an active claim exists; the matching marker owner token identifies its task
- `loop:done`: the worker handoff is complete

## Rules

- Resume the single `loop:active` issue before selecting new work.
- Never claim a second issue from an issue-bound task or branch.
- Advance at most one issue per scheduled run.
- Never widen scope or fix unrelated findings inline.
- Never add `loop:plan-approved` or `loop:pr-approved`.
- Never push or create a pull request from an unattended scheduled turn.
- Require the `verifier` subagent. Stop if it is unavailable.
- Keep the worktree clean at every committed checkpoint.
- Reconcile the progress marker with valid committed checkpoints before acting. Never recreate or recommit a completed phase.
- Update one comment containing `<!-- codex-loop:worker-progress -->`; never append duplicate progress comments.
- Require the progress marker owner token to match the token stored in the worktree-local `.codex-loop-owner` file before updating it.
- Do not add private URLs, credentials, customer names, proprietary project names, or copied private code.

## Artifact Evidence

Use four artifacts:

- `task.md`: source issue revision, Agent Assessment, owner token, scope, acceptance criteria, and human gates
- `plan.md`: files, implementation steps, verification commands, and plan gate
- `implementation.md`: status, exact files changed, plan deviations, commands, exit codes, and results
- `review.md`: verifier identity, reviewed implementation commit, evidence, verdict, and findings

The verifier reviews the implementation commit before `review.md` exists. Commit `review.md` separately. Before PR handoff, changes after the reviewed commit may contain only the matching review artifact.

`implementation.md` and `review.md` describe the current attempt. A retry updates `implementation.md` and replaces `review.md`; earlier attempts remain available in Git history.

## Checkpoint Protocol

Use this order so a crash cannot turn an old label into approval for a new revision:

1. Commit the local checkpoint.
2. Remove the approvals invalidated by that checkpoint and confirm they are absent.
3. Update the worker progress marker with the exact commit and next gate.
4. Stop when human approval is required.

A plan checkpoint invalidates both approval labels. An implementation or review checkpoint invalidates `loop:pr-approved`. The manual PR skill consumes and removes both approvals at handoff.

Any new plan revision invalidates every downstream checkpoint. Automatic reset requires a clean worktree; if uncommitted changes exist, preserve them and stop with `needs:human`. When committed implementation or review exists, create a retriage reset-and-plan commit that restores all plan-scoped code and test paths to the prior plan-checkpoint state, removes `implementation.md` and `review.md`, and updates `task.md` and `plan.md`. Reset Implementation revision, Reviewed revision, Review artifact revision, and PR approval event to pending, and reset consecutive failures to 0. If the prior plan state or affected paths cannot be isolated unambiguously, stop with `needs:human`. Historical attempts remain in Git history.

## Approval Validation

Use the GitHub marker comment's server `updatedAt` and the issue label-event timeline; label presence alone is never approval. Prefer a connector timeline operation when available, otherwise use the narrowly approved `gh api repos/<owner>/<repo>/issues/<issue>/events --paginate` read.

- A pending approval becomes valid only when the label is currently present, its latest effective `labeled` event occurred after the checkpoint marker update, no later `unlabeled` event revoked it, and the event represents the required human action.
- Record that event ID in the progress marker beside the unchanged checkpoint revision before acting.
- On recovery, accept only the exact recorded event while the label remains present and no later event revoked or replaced it.
- If an approval event raced with checkpoint publication, remove the label, reset its event to pending, and wait for a fresh human action.
- Re-read the relevant approval label and event immediately before starting implementation. The PR skill re-reads both approvals immediately before each external mutation.

## Worker Progress Template

```markdown
<!-- codex-loop:worker-progress -->
## Worker Progress

Phase: claimed
Branch: codex-gh-123-example
Owner token: <uuid>
Issue revision: sha256:<digest>
Plan revision: <commit-or-pending>
Plan approval event: <event-id-or-pending>
Implementation revision: <commit-or-pending>
Reviewed revision: <commit-or-pending>
Review artifact revision: <commit-or-pending>
PR approval event: <event-id-or-pending>
Consecutive failed runs: 0
Gate: create-plan
Pull request: <url-or-pending>
```

## Reconciliation

At the start of every run, compare the current branch and status with the active issue, marker comment, artifacts, and Git history.

- A fresh default-branch task may claim from the manager-authorized queue only when no issue is active.
- A normal Git branch creation is the local atomic claim lock. Never bypass Git's existing-branch or checked-out-worktree protection.
- A `codex-gh-*` branch is bound to the issue encoded in its name and to a random owner token stored in the ignored worktree-local file `.codex-loop-owner`. It may finish an interrupted claim for that issue, resume it, or report terminal handoff; it never selects another issue.
- Derive the branch only with `node scripts/issue-branch-name.mjs <issue-number> <issue-title>` so every contender uses the same ref.
- If the deterministic issue branch is already checked out in this worktree but `.codex-loop-owner` is missing, create a new token only when the branch is clean at the current default-branch base and GitHub has neither `loop:active` nor any Worker Progress marker for the issue. Otherwise stop with `needs:human`.
- Require exactly one progress marker with that owner token. A missing marker may be repaired only by the matching local token; a different token or duplicate markers stop with `needs:human`.
- Recompute the issue revision and compare it with the Agent Assessment, progress marker, and `task.md` before every phase. If title or body changed, remove stale approvals, set both approval events pending, add `needs:human`, update the matching marker to `Gate: retriage`, and stop. After manager retriage, keep the branch already recorded in the marker even when the title changed; update task and plan on that branch and require fresh plan approval.
- When the current issue and refreshed Agent Assessment match but `task.md` still has the prior revision and the owner marker has `Gate: retriage`, treat that exact state as completed manager retriage: run the downstream reset protocol, commit the new task and plan checkpoint on the recorded branch, clear approvals, set all downstream marker fields to pending, and wait for fresh plan approval.
- When the issue, refreshed assessment, `task.md`, and `plan.md` all match the existing revision but the owner marker still has `Gate: retriage`, treat it as an A-to-B-to-A scope restoration. Keep matching downstream checkpoints, clear both approvals, set both approval events pending, republish the same plan revision with `Gate: loop:plan-approved`, and require fresh plan approval.
- A confirmed claim with missing artifacts resumes artifact creation. Missing files alone never strand the issue.
- When a checkpoint commit exists but its marker revision is missing, derive the revision only from an unambiguous valid commit: a normal plan commit changes only matching task and plan artifacts; implementation matches the approved plan and passes `npm test`; review contains only the matching `review.md` and names the implementation commit.
- Recognize a committed reset-and-plan checkpoint as recoverable only when its diff updates the matching task and plan, deletes the matching implementation and review artifacts, and restores every prior plan-scoped code and test path exactly to the preceding plan-checkpoint state. Clear approvals and publish the new Issue and Plan revisions with all downstream fields and approval events pending and `Gate: loop:plan-approved`, without recommitting.
- Repair a missing or stale marker from those validated commits without recommitting them. Apply the checkpoint approval invalidation before publishing the repaired marker.
- Continue uncommitted work only when every changed path matches the current approved phase. Stop with `needs:human` on a branch mismatch, conflicting artifacts, ambiguous commits, or unrelated changes.
- If a pull request already exists, stop implementation and use the manual PR skill to reconcile the progress marker and terminal labels.

## Workflow

1. Read `AGENTS.md`, `docs/loop-cards.md`, and the current issue artifacts, then run reconciliation.
2. Look for open `loop:active` issues and inspect their labels and marker comments. If more than one exists, stop with `needs:human`. Resume the single active issue only from its matching issue-bound branch.
3. If the current issue-bound branch has no active issue, finish an interrupted claim only when that same issue remains eligible and has no linked pull request. If it has `loop:done` or a linked pull request, report terminal handoff and tell the human to pause and archive this task.
4. From a fresh default-branch task with no active issue, discover candidates:
   - Prefer the GitHub connector when available.
   - Otherwise use `gh issue list --label risk:low --label agent:ready --state open --json number,title,labels,body,url,createdAt --limit 20`.
   - Sort by `createdAt`, inspect comments and closing PR references with `gh issue view <number> --comments --json number,title,body,labels,comments,closedByPullRequestsReferences,url,createdAt`, and claim the first eligible issue without an open linked PR. This fixed order is assignment, not worker task judgment.
5. Require exactly one risk label, one type label, one routing label, and one Agent Assessment containing `<!-- codex-loop:agent-assessment -->`. Recompute its issue revision fingerprint and require its Risk, Type, and Agent-ready fields to match the current body and labels.
6. From the clean default branch, require `.codex-loop-owner` to be absent, derive the branch with `scripts/issue-branch-name.mjs` using the title from the validated assessment snapshot, and atomically create it using normal Git branch protection. Generate the owner token with Node.js `crypto.randomUUID()` and persist it in `.codex-loop-owner` before any GitHub write. Apply the narrow missing-token recovery rule above after a crash; otherwise stop if the branch already exists or is checked out elsewhere.
7. Claim or finish claiming that issue: re-read active issues and marker tokens, remove both approval labels and confirm they are absent, add `loop:active`, create the worker progress marker at `claimed` with the current Issue revision and `Gate: create-plan` only when none exists, and re-read all labels and markers. Continue only when exactly one marker contains the local owner token. Never overwrite another token. Do not create repository files until the claim is confirmed; conflicting concurrent claims stop with `needs:human`.
8. Create `task.md` with the issue revision and owner token plus `plan.md`, then commit them as one isolated plan checkpoint. Remove both approval labels, confirm they are absent, record the Issue and Plan revisions with both approval events pending, and stop for `loop:plan-approved`. If a valid plan checkpoint already exists, reconcile it instead of recreating it.
9. On unchanged runs before approval, report the recorded gate without changing files or comments.
10. If the plan changes, run the downstream reset protocol when needed, commit the new plan checkpoint, remove both approval labels, confirm they are absent, record the new plan revision with both approval events and every downstream revision pending, and stop again.
11. After validating and recording the plan approval event, re-read it, remove any early `loop:pr-approved`, and confirm PR approval is absent. Implement only the approved scope, update `implementation.md`, remove the prior `review.md` on a retry, and run `npm test`. If a passing implementation commit is already recorded, resume from verification.
12. If tests fail, keep only plan-scoped work uncommitted, update the consecutive failure count, and retry on a later run. After three consecutive failed runs, add `needs:human` with a specific blocker.
13. When tests pass, re-read the exact recorded plan approval and current issue revision immediately before commit. If either changed or was revoked, do not commit. Otherwise reset consecutive failed runs to 0 and commit the implementation checkpoint. Re-read both plan approval and issue revision before publishing the marker; if either is no longer valid, leave the local commit unrecorded and stop. Otherwise remove `loop:pr-approved`, confirm it is absent, and record the implementation commit with PR approval event pending.
14. Re-read the plan approval and current issue revision once more, then spawn the `verifier` subagent to review that exact implementation commit when no matching review exists. Copy its result into a new `review.md` without changing the verdict.
15. Commit `review.md` as an isolated review checkpoint, remove `loop:pr-approved`, confirm it is absent, and record both the reviewed implementation commit and review artifact commit with PR approval event pending.
16. If the verdict is `NEEDS_WORK`, repair only approved-scope findings on a later run, update `implementation.md`, replace the prior `review.md`, and repeat tests and independent verification. Escalate scope or judgment questions with `needs:human`.
17. If the verdict is `APPROVED`, stop for a fresh `loop:pr-approved`.
18. After validating and recording a fresh `loop:pr-approved` event, set `Gate: manual-pr-handoff` and do not push from the scheduled turn. Report the exact branch, reviewed implementation commit, proposed PR title, and instruction to invoke `$create-github-pr` manually in this same task.

For offline demonstrations, use `docs/examples/GH-003-add-link-report-output/` and update `docs/loop-state.md` instead of GitHub.

## Output

Return:

- selected issue and branch
- phase advanced
- files and commits created
- verification command and result
- reviewed implementation commit, when available
- current human gate
- next safe action
