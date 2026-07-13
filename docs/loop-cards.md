# Loop Job Cards

Use these cards before changing automation prompts or skill behavior.

## Manager Loop

```text
JOB:        classify and route GitHub Issues
INPUTS:     open issues, labels, linked PRs, repository evidence, existing assessments
ALLOWED:    in apply mode only, labels and one marked assessment comment
FORBIDDEN:  code changes, branches, pull requests, merges, closing without merged-PR evidence
OUTPUT:     queue with exclusive risk, type, and routing labels
EVALUATION: clear low-risk work gets agent:ready; risky or ambiguous work gets needs:human
```

## Worker Loop

```text
JOB:        implement one approved issue and prepare PR handoff
INPUTS:     one active issue, Agent Assessment, same-task worktree, repo code, tests
ALLOWED:    loop:active, one progress comment, issue branch, artifacts, code, tests, local commits
FORBIDDEN:  choosing untriaged work, widening scope, self-review, scheduled push, PR creation, merge
OUTPUT:     reviewed implementation tied to an exact commit and a manual PR handoff
EVALUATION: approved scope matches the diff, tests pass, verifier approves, evidence is auditable
```

## Verifier Agent

```text
JOB:        review the exact implementation commit
INPUTS:     issue, task, plan, implementation, commit diff, test evidence
ALLOWED:    read files and report findings
FORBIDDEN:  editing files, staging changes, pushing, creating PRs
OUTPUT:     APPROVED or NEEDS_WORK with reviewed commit and concise reasons
EVALUATION: serious mismatches and missing tests are caught before PR handoff
```

## Label Ownership

| Owner | Labels |
| --- | --- |
| Manager | `risk:*`, `type:*`, `agent:ready` |
| Manager or worker | `needs:human` |
| Worker | `loop:active`, `loop:done`; removes invalidated approvals |
| Human | `loop:plan-approved`, `loop:pr-approved` |

`needs:human` always denies worker progress. Human approval labels never come from an agent; the worker removes them when a newer checkpoint invalidates them.

## State Transitions

| State | Required next step |
| --- | --- |
| `needs:triage` | Manager replaces conflicting labels and updates one marked Agent Assessment. |
| `needs:human` | Human incorporates the decision into the issue body; manager fingerprints and retriages it. An active issue keeps its owner and branch through the marked retriage gate. |
| Ready | A fresh task atomically creates the issue branch, records an owner token, and claims the oldest eligible issue. |
| Planning | Worker commits `task.md` and `plan.md`, clears stale approvals, records the plan commit, and waits. |
| Implementing | Human adds `loop:plan-approved`; worker implements and commits passing work. |
| Reviewing | Worker clears early PR approval; verifier reviews the exact implementation commit. |
| Needs work | Worker updates implementation evidence, replaces review evidence, and repeats tests and review. |
| PR gate | Human adds `loop:pr-approved`; the scheduled worker reports manual handoff. |
| Done | Manual PR skill reuses or creates one draft PR, consumes approvals, marks done, and the task is archived. |

Approval labels are valid only through their post-checkpoint GitHub event IDs. Unchanged human gates produce no file changes and no duplicate comments.
