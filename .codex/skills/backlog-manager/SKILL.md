---
name: backlog-manager
description: Classify GitHub Issues for loop engineering by risk, type, and agent readiness. Use from Codex automation or when asked to triage the backlog.
---

# Backlog Manager

Run the manager loop. This skill decides what is safe for the worker loop and never writes code.

## Job Card

- JOB: classify and route GitHub Issues
- INPUTS: open issues, labels, linked pull requests, repository evidence, existing Agent Assessment comments
- ALLOWED: in apply mode only, labels and comments
- FORBIDDEN: code changes, branches, pull requests, merges, closing issues without merged-PR evidence
- OUTPUT: labelled issues plus one inspectable Agent Assessment per issue
- EVALUATION: clear low-risk work is routed to `agent:ready`; risky or ambiguous work gets `needs:human` with a specific question

## Label Invariants

- Risk: exactly one of `risk:low` or `risk:high`
- Type: exactly one `type:*` label
- Routing: exactly one of `agent:ready` or `needs:human`
- Worker state: skip `loop:active` and `loop:done`; approval labels are invalid on unclaimed issues

Treat `agent:ready` as a permission grant. Stable label state never combines it with `needs:human`, `risk:high`, or `needs:triage`. The explicit deny-first finalization may temporarily add `agent:ready` while a denying routing label remains; denial wins until that label is removed as the last mutation.

An Agent Assessment is current only when its issue revision fingerprint and Risk, Type, and Agent-ready fields match the current issue body and labels.

The issue title and body are the sole authoritative scope. Comments may provide evidence, but a clarification that changes scope or acceptance criteria must be incorporated into the issue body by a human before the manager may grant `agent:ready`.

## Modes

### DRY-RUN

Inspect issues and report exactly what would change. Change nothing.

### APPLY

Apply only a still-current successful dry run after the human explicitly approves apply mode. Rerun the dry run if the issue, labels, or linked pull requests changed.

## Active Retriage Exception

Normally the manager skips active issues. It may retriage one only when all of these are true:

- the issue has `loop:active` and `needs:human`, with no linked pull request
- exactly one Worker Progress marker matches the issue branch and owner token
- the marker has `Gate: retriage` because the worker detected a title or body change
- the human incorporated the decision into the issue body and explicitly approved manager APPLY mode

Preserve `loop:active`, the recorded branch, owner token, and worker artifacts. Apply the same fingerprint, assessment, targeted-label, and readback protocol. If the work remains low-risk and clear, restore `agent:ready` and remove `needs:human`; otherwise keep it blocked. The worker creates a new plan checkpoint and requires fresh plan approval before implementation resumes.

At the start of active retriage, remove both approval labels and confirm they are absent. For a ready result, keep `needs:human` in place while adding `agent:ready`, re-read the matching retriage marker and worker state, then remove `needs:human` as the final mutation. This temporary denied state is safe and keeps the exception valid until finalization. For a blocked result, keep `needs:human` and remove `agent:ready`.

## Instructions

1. Read `AGENTS.md`, `README.md`, `docs/loop-cards.md`, and `docs/loop-state.md`.
2. Discover open issues with creation time:
   - Prefer the GitHub connector when available.
   - Otherwise use `gh issue list --state open --json number,title,labels,body,url,createdAt,updatedAt --limit 50`.
   - Inspect each candidate, comments, and closing PR references with `gh issue view <number> --comments --json number,title,body,labels,comments,closedByPullRequestsReferences,url,createdAt,updatedAt`.
   - If GitHub is unavailable, use `docs/examples/GH-002-add-null-input-coverage/issue.md`.
3. Skip issues carrying `loop:done` or an open linked pull request. Skip `loop:active` unless every Active Retriage Exception condition is satisfied.
4. Read relevant repository files when an issue claims existing behavior. Do not classify solely from an unverified premise.
5. Classify risk:
   - `risk:low`: small, reversible, clear acceptance criteria, and locally verifiable.
   - `risk:high`: broad architecture, unclear behavior, security-sensitive work, data migration, missing acceptance criteria, or hard-to-verify work.
6. Select exactly one type: `type:feature`, `type:bug`, `type:docs`, `type:test`, `type:refactor`, or `type:chore`.
7. Route to `agent:ready` only when risk is low and no human judgment is needed. Otherwise route to `needs:human` and ask one specific question.
8. Compute `Issue revision` as the SHA-256 of the UTF-8 bytes produced by `JSON.stringify({number,title,body})`, with no trailing newline.
9. In apply mode, publish ready classifications deny-first:
   - Remove any `loop:plan-approved` or `loop:pr-approved` labels from unclaimed issues and from a validated Active Retriage Exception.
   - Remove `agent:ready` first. Then mutate only manager-owned risk, type, and routing labels; never replace the full label set or remove worker-state labels.
   - Re-read worker-state labels before every mutation. If `loop:done` or an open linked pull request appears, stop. If `loop:active` appears outside a still-valid Active Retriage Exception, stop.
   - Apply the selected risk and type while permission remains denied.
   - Create or update exactly one Agent Assessment comment containing `<!-- codex-loop:agent-assessment -->`, the issue revision, and the selected fields. Never append duplicate assessments.
   - Re-read the issue and all assessment comments. Continue only when exactly one marker exists and its fingerprint and fields match the issue and proposed final labels.
   - Re-read worker state once more. For normal ready work, keep a denying routing label until `agent:ready` is added, then remove the denial last. Use the explicit Active Retriage finalization order above for active work. For blocked work, add `needs:human` before removing any other routing label.
   - Re-read again. If the final assessment or labels do not match, remove `agent:ready`, add `needs:human`, and report the recovery state.
10. In live mode, keep GitHub authoritative and do not update `docs/loop-state.md`. Update that file only for offline examples.

## Agent Assessment Template

```markdown
<!-- codex-loop:agent-assessment -->
## Agent Assessment

Issue revision: sha256:<digest>
Risk: low
Type: test
Agent-ready: yes

Reason: Small isolated coverage change with clear acceptance criteria and `npm test` verification.
```

For human-gated work:

```markdown
<!-- codex-loop:agent-assessment -->
## Agent Assessment

Issue revision: sha256:<digest>
Risk: high
Type: feature
Agent-ready: no

Reason: The issue changes behavior that is not specified.
Question: Which behavior should be used when input is empty?
```

## Output

Return:

- mode used
- issues inspected
- repository evidence checked
- proposed or applied label replacements
- proposed or applied Agent Assessment updates
- issues requiring human input
- whether the worker loop has eligible work
