#!/usr/bin/env bash
set -euo pipefail

gh auth status
gh label create "needs:triage" --description "Manager classification required" --color "D4C5F9" --force
gh label create "risk:low" --description "Small, reversible, locally verifiable work" --color "0E8A16" --force
gh label create "risk:high" --description "Human-led or high-impact work" --color "B60205" --force
gh label create "type:feature" --description "Feature work" --color "1D76DB" --force
gh label create "type:bug" --description "Bug fix" --color "D73A4A" --force
gh label create "type:docs" --description "Documentation work" --color "0075CA" --force
gh label create "type:test" --description "Test coverage work" --color "5319E7" --force
gh label create "type:refactor" --description "Behavior-preserving refactor" --color "C2E0C6" --force
gh label create "type:chore" --description "Repository maintenance" --color "FEF2C0" --force
gh label create "agent:ready" --description "Manager permits worker selection" --color "0E8A16" --force
gh label create "needs:human" --description "Human judgment required" --color "B60205" --force
gh label create "loop:active" --description "Active worker claim; marker identifies owner" --color "FBCA04" --force
gh label create "loop:plan-approved" --description "Human approves the recorded plan revision" --color "0052CC" --force
gh label create "loop:pr-approved" --description "Human approves manual push and draft PR creation" --color "0052CC" --force
gh label create "loop:done" --description "Worker PR handoff is complete" --color "6F42C1" --force
