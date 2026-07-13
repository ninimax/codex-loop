---
name: create-github-pr
description: Prepare or create a GitHub Pull Request for an approved loop task.
---

# Create GitHub PR

Run this skill manually in the existing worker task after implementation and verifier review.

## Existing PR Recovery

Check for an open pull request from the issue branch before applying creation preconditions. If one exists, make no new external change until all of these match:

- the open issue title and body fingerprint, Agent Assessment, `task.md`, and progress marker
- the issue remains `risk:low` and `agent:ready` with exactly one type label and no `needs:triage`, `risk:high`, or `needs:human`
- issue number, PR head branch, and current branch
- marker owner token and worktree-local `.codex-loop-owner`
- marker gate `manual-pr-handoff`, `terminalizing`, or `complete`
- clean local HEAD and PR head commit
- progress marker, current artifacts, approved review, and reviewed implementation commit
- exactly one open draft pull request from the issue branch to the repository default branch
- the pull request title identifies the issue and its body contains the artifact paths, reviewed commit, verification result, and human-gate evidence
- `git diff <reviewed-implementation>..HEAD` contains only the matching `review.md`
- the recorded plan and PR approval events, or issue-timeline evidence that a valid recorded approval was consumed during handoff

When they match, update the progress marker with the existing PR URL, remove `loop:active` and any consumed approvals that remain, and add `loop:done`. This reconciliation is idempotent and does not require already-consumed labels to still be present. Stop with `needs:human` when authority or revisions cannot be proven.

## Creation Preconditions

- The issue has `loop:pr-approved`.
- The issue still has `loop:plan-approved`.
- The issue is open with `risk:low` and `agent:ready`, no denying label, and exactly one matching type label.
- The issue still has `loop:active` and one worker progress marker matching this branch.
- The current title and body fingerprint matches exactly one Agent Assessment, `task.md`, and the progress marker.
- The marker owner token matches `.codex-loop-owner` and its gate is `manual-pr-handoff`.
- `review.md` verdict is `APPROVED`.
- `review.md` identifies the implementation commit reviewed.
- The progress marker records the same implementation and review artifact commits.
- The marker records the exact current plan and PR approval event IDs bound to those revisions.
- Changes after the reviewed commit contain only the matching `review.md` artifact.
- The branch and working tree are clean.
- `npm test` passes immediately before handoff.

These preconditions apply when no pull request exists. Stop when any precondition fails. Never reinterpret approval or repair code in this skill.

## Workflow

1. Read the issue, Agent Assessment, progress marker, `.codex-loop-owner`, `task.md`, `plan.md`, `implementation.md`, and `review.md`; recompute the issue fingerprint.
2. Check for existing pull requests and run Existing PR Recovery when exactly one matches.
3. If no PR exists and the marker still has `Gate: loop:pr-approved`, validate and record the current PR approval event, then set `Gate: manual-pr-handoff`.
4. Confirm every Creation Precondition, including matching issue, owner, artifact, gate, and approval event revisions.
5. Run `git status --short`, verify the reviewed revision, and run `npm test`.
6. Prepare a populated body from `.github/pull_request_template.md` with artifact paths, reviewed commit, test result, and human gates.
7. Immediately before push, re-read the issue fingerprint, both approval labels, and their recorded events; stop on scope change, revocation, or replacement. Push the already-reviewed branch.
8. Immediately before creation, re-read the issue fingerprint and both approvals again; create one draft pull request only while they remain valid.
9. Update the worker progress marker with the PR URL and `Gate: terminalizing`, remove `loop:active` and both consumed approval labels, add `loop:done`, then set `Gate: complete`.
10. Report the PR URL, tell the human to pause and archive this issue-bound task, and leave merge to a human. The next issue starts in a fresh default-branch Worktree task.

## Commands

Use equivalent GitHub connector operations when available. With `gh`, the approved flow is:

```bash
git status --short
git diff --name-only <reviewed-implementation>..HEAD
npm test
gh pr list --head <branch> --state open --json number,title,url
gh pr view <number> --json title,body,headRefName,headRefOid,baseRefName,isDraft,url
gh api repos/<owner>/<repo>/issues/<issue>/events --paginate
git push --set-upstream origin <branch>
gh pr create --draft --title "GH-<number> <short summary>" --body "<populated pull request body>"
```

If live GitHub access is unavailable, report the exact branch, reviewed commit, PR title, and populated body without mutating GitHub.
