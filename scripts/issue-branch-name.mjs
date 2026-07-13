const [issueNumber, issueTitle] = process.argv.slice(2);
const fail = (message) => {
  process.stderr.write(`${message}\n`);
  process.exit(1);
};

if (!/^[1-9]\d*$/.test(issueNumber ?? "")) {
  fail("Issue number must be a positive integer");
}

if (!issueTitle?.trim()) {
  fail("Issue title is required");
}

const normalizedSlug = issueTitle
  .normalize("NFKD")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "")
  .slice(0, 40)
  .replace(/-+$/g, "");
const slug = normalizedSlug || "issue";

process.stdout.write(`codex-gh-${issueNumber}-${slug}\n`);
