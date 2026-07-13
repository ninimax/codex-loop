import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repositoryRoot = new URL("../", import.meta.url);
const repositoryPath = fileURLToPath(repositoryRoot);
const branchNameScript = fileURLToPath(
  new URL("../scripts/issue-branch-name.mjs", import.meta.url),
);

const readRepositoryFile = (relativePath) =>
  readFile(new URL(relativePath, repositoryRoot), "utf8");

test("keeps live loop artifacts visible to Git", () => {
  const result = spawnSync(
    "git",
    ["check-ignore", "--quiet", "--no-index", "docs/loops/README.md"],
    { cwd: repositoryPath, encoding: "utf8" },
  );

  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stderr || "docs/loops is gitignored");

  const ownerFile = spawnSync(
    "git",
    ["check-ignore", "--quiet", "--no-index", ".codex-loop-owner"],
    { cwd: repositoryPath, encoding: "utf8" },
  );

  assert.ifError(ownerFile.error);
  assert.equal(ownerFile.status, 0, ownerFile.stderr || "owner file is tracked");
});

test("schedules the worker from an existing task with independent review", async () => {
  const workerSkill = await readRepositoryFile(
    ".codex/skills/github-loop-runner/SKILL.md",
  );
  const workerPrompt = await readRepositoryFile(
    ".github/codex/prompts/loop-watcher.md",
  );
  const automationGuide = await readRepositoryFile(
    "docs/automation/codex-scheduled-automation.md",
  );
  const workerContract = `${workerSkill}\n${workerPrompt}\n${automationGuide}`;
  const workerProgressTemplate =
    workerSkill.match(
      /## Worker Progress Template[\s\S]*?```markdown\n([\s\S]*?)```/,
    )?.[1] ?? "";

  assert.match(workerSkill, /Schedule this skill from one existing Codex task/i);
  assert.match(workerPrompt, /scheduled from one existing Codex task/i);
  assert.match(automationGuide, /Schedule work from that existing task/i);
  assert.match(automationGuide, /git config --get user\.name/i);
  assert.match(automationGuide, /pre-approve only the narrowly scoped/i);
  assert.match(
    workerSkill,
    /Require the `verifier` subagent\. Stop if it is unavailable/i,
  );
  assert.match(workerSkill, /task is permanently bound to that issue/i);
  assert.match(
    workerSkill,
    /A plan checkpoint invalidates both approval labels/i,
  );
  assert.match(
    workerSkill,
    /An implementation or review checkpoint invalidates `loop:pr-approved`/i,
  );
  assert.match(workerSkill, /Missing files alone never strand the issue/i);
  assert.match(workerSkill, /label presence alone is never approval/i);
  assert.match(workerSkill, /random owner token/i);
  assert.match(workerSkill, /duplicate markers stop with `needs:human`/i);
  assert.match(workerSkill, /scripts\/issue-branch-name\.mjs/);
  assert.match(workerProgressTemplate, /Gate: create-plan/);
  assert.match(
    workerSkill,
    /fixed order is assignment, not worker task judgment/i,
  );
  assert.doesNotMatch(
    workerProgressTemplate,
    /Gate: loop:plan-approved/,
  );
  assert.match(
    workerSkill,
    /re-read the exact recorded plan approval and current issue revision/i,
  );
  assert.match(
    workerSkill,
    /reset consecutive failed runs to 0/i,
  );
  assert.match(
    workerSkill,
    /Any new plan revision invalidates every downstream checkpoint/i,
  );
  assert.match(
    workerSkill,
    /restores all plan-scoped code and test paths to the prior plan-checkpoint state/i,
  );
  assert.doesNotMatch(
    workerContract,
    /(?:fall back to|fallback to|may|can) (?:a )?self[- ]review|self[- ]review (?:fallback|if|when)/i,
  );

  const pullRequestSkill = await readRepositoryFile(
    ".codex/skills/create-github-pr/SKILL.md",
  );

  assert.match(
    pullRequestSkill,
    /reconciliation is idempotent and does not require already-consumed labels/i,
  );
  assert.match(
    pullRequestSkill,
    /Immediately before push, re-read the issue fingerprint, both approval labels/i,
  );
  assert.match(
    pullRequestSkill,
    /Immediately before creation, re-read the issue fingerprint and both approvals again/i,
  );
  assert.match(
    pullRequestSkill,
    /open issue title and body fingerprint, Agent Assessment, `task.md`, and progress marker/i,
  );
  assert.match(pullRequestSkill, /exactly one open draft pull request/i);
});

test("derives one deterministic branch for each issue", () => {
  const first = spawnSync(
    process.execPath,
    [branchNameScript, "42", "Add null input coverage"],
    { cwd: repositoryPath, encoding: "utf8" },
  );
  const second = spawnSync(
    process.execPath,
    [branchNameScript, "42", "Add null input coverage"],
    { cwd: repositoryPath, encoding: "utf8" },
  );
  const nonAscii = spawnSync(
    process.execPath,
    [branchNameScript, "7", "链接检查"],
    { cwd: repositoryPath, encoding: "utf8" },
  );
  const invalid = spawnSync(
    process.execPath,
    [branchNameScript, "0", "Invalid issue"],
    { cwd: repositoryPath, encoding: "utf8" },
  );

  assert.equal(first.status, 0, first.stderr);
  assert.equal(second.status, 0, second.stderr);
  assert.equal(nonAscii.status, 0, nonAscii.stderr);
  assert.notEqual(invalid.status, 0);
  assert.equal(first.stdout, "codex-gh-42-add-null-input-coverage\n");
  assert.equal(second.stdout, first.stdout);
  assert.equal(nonAscii.stdout, "codex-gh-7-issue\n");
});

test("includes every offline workshop example", async () => {
  const requiredPaths = [
    "docs/examples/GH-001-check-markdown-links/task.md",
    "docs/examples/GH-001-check-markdown-links/issue.md",
    "docs/examples/GH-001-check-markdown-links/plan.md",
    "docs/examples/GH-001-check-markdown-links/implementation.md",
    "docs/examples/GH-001-check-markdown-links/review.md",
    "docs/examples/GH-002-add-null-input-coverage/issue.md",
    "docs/examples/GH-003-add-link-report-output/issue.md",
    "docs/examples/GH-003-add-link-report-output/task.md",
    "docs/examples/GH-003-add-link-report-output/plan.md",
  ];

  await Promise.all(
    requiredPaths.map((relativePath) =>
      access(new URL(relativePath, repositoryRoot)),
    ),
  );

  const completedReview = await readRepositoryFile(
    "docs/examples/GH-001-check-markdown-links/review.md",
  );
  const completedIssue = await readRepositoryFile(
    "docs/examples/GH-001-check-markdown-links/issue.md",
  );

  assert.match(completedReview, /`[a-f0-9]{40}`/);
  assert.match(completedReview, /Reviewed at: `[^`]+`/);
  assert.doesNotMatch(completedIssue, /loop:(?:plan|pr)-approved/);
  assert.doesNotMatch(completedIssue, /loop:done/);

  const planningIssue = await readRepositoryFile(
    "docs/examples/GH-003-add-link-report-output/issue.md",
  );
  const planningPlan = await readRepositoryFile(
    "docs/examples/GH-003-add-link-report-output/plan.md",
  );

  assert.match(planningIssue, /Plan revision: offline-GH003-plan-v1/);
  assert.match(planningIssue, /Owner token: offline-GH003-owner-v1/);
  assert.match(planningIssue, /Issue revision: offline-GH003-issue-v1/);
  assert.match(planningIssue, /Plan approval event: pending/);
  assert.match(planningPlan, /offline-GH003-plan-v1/);
});

test("bootstraps eligible live work before the worker starts", async () => {
  const workshopScript = await readRepositoryFile("docs/workshop-script.md");

  assert.match(workshopScript, /Create one issue.*needs:triage/is);
  assert.match(workshopScript, /Run `\$backlog-manager` in DRY-RUN/i);
  assert.match(workshopScript, /explicitly approve APPLY mode/i);
  assert.match(
    workshopScript,
    /Confirm it has exactly `risk:low`, `type:test`, and `agent:ready`/i,
  );
  assert.match(workshopScript, /With connector-only access/i);
});

test("invalidates approvals when revisions change", async () => {
  const managerSkill = await readRepositoryFile(
    ".codex/skills/backlog-manager/SKILL.md",
  );
  const workerSkill = await readRepositoryFile(
    ".codex/skills/github-loop-runner/SKILL.md",
  );
  const pullRequestSkill = await readRepositoryFile(
    ".codex/skills/create-github-pr/SKILL.md",
  );

  assert.match(
    managerSkill,
    /remove any `loop:plan-approved` or `loop:pr-approved` labels from unclaimed issues/i,
  );
  assert.match(workerSkill, /remove both approval labels/i);
  assert.match(workerSkill, /remove `loop:pr-approved`/i);
  assert.match(pullRequestSkill, /remove `loop:active` and both consumed approval labels/i);
  assert.match(managerSkill, /publish ready classifications deny-first/i);
  assert.match(managerSkill, /Issue revision: sha256:<digest>/i);
  assert.match(managerSkill, /sole authoritative scope/i);
  assert.match(managerSkill, /never replace the full label set/i);
  assert.match(managerSkill, /Active Retriage Exception/i);
  assert.match(
    managerSkill,
    /keep `needs:human` in place while adding `agent:ready`/i,
  );
  assert.match(
    workerSkill,
    /keep the branch already recorded in the marker even when the title changed/i,
  );
  assert.match(managerSkill, /Re-read again/i);
});

test("defines each workshop label exactly once", async () => {
  const setupScript = await readRepositoryFile(
    "scripts/setup-workshop-labels.sh",
  );
  const labels = [
    ...setupScript.matchAll(
      /^gh label create\s+(?:"([^"]+)"|'([^']+)'|(\S+))/gm,
    ),
  ].map(([, doubleQuoted, singleQuoted, unquoted]) =>
    doubleQuoted ?? singleQuoted ?? unquoted,
  );
  const requiredLabels = [
    "needs:triage",
    "risk:low",
    "risk:high",
    "type:feature",
    "type:bug",
    "type:docs",
    "type:test",
    "type:refactor",
    "type:chore",
    "agent:ready",
    "needs:human",
    "loop:active",
    "loop:plan-approved",
    "loop:pr-approved",
    "loop:done",
  ];

  assert.equal(new Set(labels).size, labels.length);
  assert.deepEqual(labels.toSorted(), requiredLabels.toSorted());
});

test("requires reviewed revision and verification evidence in pull requests", async () => {
  const pullRequestTemplate = await readRepositoryFile(
    ".github/pull_request_template.md",
  );

  assert.match(pullRequestTemplate, /^\- Reviewed implementation commit:$/m);
  assert.match(pullRequestTemplate, /^\- Verification result:$/m);
});
