import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const pkgPath = resolve(dirname(fileURLToPath(import.meta.url)), "../package.json");

const arg = process.argv[2];
const dryRun = process.argv.includes("--dry-run");
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

type VersionBump = "patch" | "minor" | "major";

if (!arg) {
  console.error(`
Usage:
  pnpm tsx scripts/release.ts <version|patch|minor|major>

Options:
  --dry-run   Print commands without executing
`);
  process.exit(1);
}

function formatCommand(file: string, args: string[]): string {
  return [file, ...args.map((part) => (/\s/.test(part) ? JSON.stringify(part) : part))].join(" ");
}

function run(file: string, args: string[]) {
  console.info(`\n$ ${formatCommand(file, args)}`);
  if (!dryRun) {
    execFileSync(file, args, { stdio: "inherit" });
  } else {
    console.info("⚠️ DRY RUN: command skipped");
  }
}

function output(file: string, args: string[]): string {
  console.info(`\n$ ${formatCommand(file, args)}`);
  return execFileSync(file, args, { encoding: "utf8" }).trim();
}

function ensureCleanGit() {
  const status = output("git", ["status", "--porcelain"]);
  if (status) {
    console.error("❌ Git working directory not clean");
    console.error(status);
    process.exit(1);
  }
}

function getCurrentBranch(): string {
  return output("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
}

function ensureBranchExists(branch: string) {
  try {
    output("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]);
  } catch {
    console.error(`❌ Branch ${branch} does not exist`);
    process.exit(1);
  }
}

function ensureTagDoesNotExist(tag: string) {
  try {
    output("git", ["rev-parse", "--verify", "--quiet", `refs/tags/${tag}`]);
    console.error(`❌ Tag ${tag} already exists`);
    process.exit(1);
  } catch {
    // Tag does not exist → OK
  }
}

function isVersionBump(value: string): value is VersionBump {
  return value === "patch" || value === "minor" || value === "major";
}

function bumpVersion(current: string, type: VersionBump): string {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/.exec(current);
  if (!match) {
    console.error(`❌ Invalid current version in package.json: ${current}`);
    process.exit(1);
  }

  let major = Number(match[1]);
  let minor = Number(match[2]);
  let patch = Number(match[3]);
  const isPrerelease = current.includes("-");

  if (type === "major") {
    major++;
    minor = 0;
    patch = 0;
  } else if (type === "minor") {
    minor++;
    patch = 0;
  } else if (!isPrerelease) {
    patch++;
  }

  return `${major}.${minor}.${patch}`;
}

function resolveVersion(argument: string): string {
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { version: string };
  const version = isVersionBump(argument) ? bumpVersion(pkg.version, argument) : argument;

  if (!versionPattern.test(version)) {
    console.error(`❌ Invalid version: ${version}`);
    process.exit(1);
  }
  return version;
}

function updatePackageVersion(version: string) {
  console.info(`\n$ update package.json version to ${version}`);
  if (dryRun) {
    console.info("⚠️ DRY RUN: command skipped");
    return;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { version: string };
  pkg.version = version;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
}

function generateChangelog(version: string) {
  // Get previous tag safely
  const previousTag = (() => {
    try {
      return output("git", ["describe", "--tags", "--abbrev=0"]);
    } catch {
      return "";
    }
  })();

  const range = previousTag ? `${previousTag}..HEAD` : "HEAD";
  const log = output("git", ["log", "--pretty=format:- %s (%h)", range]);

  const content = `# ${version}\n\n${log}\n`;
  console.info("\n$ write CHANGELOG_RELEASE.md");
  if (dryRun) {
    console.info("⚠️ DRY RUN: command skipped");
  } else {
    writeFileSync("CHANGELOG_RELEASE.md", content);
  }
}

async function confirm(version: string) {
  if (dryRun) {
    console.info(`⚠️ DRY RUN: automatically confirmed release ${version}`);
    return;
  }
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const question = (q: string) => new Promise<string>((res) => rl.question(q, res));
  const answer = await question(`Release version ${version}? (y/N) `);
  rl.close();
  if (answer.trim().toLowerCase() !== "y") {
    console.info("Cancelled.");
    process.exit(0);
  }
}

function commitVersion(version: string) {
  run("git", ["add", "package.json"]);
  if (!dryRun) {
    const staged = output("git", ["diff", "--cached", "--name-only", "--", "package.json"]);
    if (!staged) {
      console.info("⚠️ No changes to commit, skipping commit step");
      return;
    }
  }
  run("git", ["commit", "-m", `chore(release): v${version}`]);
}

function mergeBranches() {
  // Safe merge, works even if branches have diverged
  run("git", ["checkout", "master"]);
  run("git", ["merge", "--no-ff", "--no-edit", "development"]);
}

function createTag(version: string) {
  run("git", ["tag", `v${version}`]);
}

function abortMergeIfNeeded() {
  if (dryRun) {
    return;
  }
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", "MERGE_HEAD"], { stdio: "ignore" });
  } catch {
    return;
  }
  run("git", ["merge", "--abort"]);
}

function pushAll(version: string) {
  run("git", ["push", "origin", "development"]);
  run("git", ["push", "origin", "master"]);
  run("git", ["push", "origin", `v${version}`]);
}

function createGithubRelease(version: string) {
  try {
    // Autogenerated "What's Changed" notes on GitHub
    run("gh", [
      "release",
      "create",
      `v${version}`,
      "--title",
      `Release v${version}`,
      "--generate-notes",
    ]);
  } catch {
    console.warn("⚠️ GitHub release failed. You may need to create it manually.");
  }
}

async function main() {
  ensureCleanGit();
  const originalBranch = getCurrentBranch();
  if (originalBranch === "HEAD") {
    console.error("❌ Cannot release from a detached HEAD");
    process.exit(1);
  }

  const version = resolveVersion(arg);
  ensureBranchExists("development");
  ensureBranchExists("master");
  ensureTagDoesNotExist(`v${version}`);

  console.info(`\n📦 Preparing release ${version}`);
  if (dryRun) {
    console.info("⚠️ DRY RUN MODE");
  }

  await confirm(version);

  try {
    run("git", ["checkout", "development"]);

    updatePackageVersion(version);
    commitVersion(version);

    mergeBranches();

    generateChangelog(version);
    createTag(version);

    pushAll(version);
    createGithubRelease(version);

    run("git", ["checkout", originalBranch]);

    console.info(`\n✅ Release ${version} complete`);
  } catch (error) {
    console.error("\n❌ Release failed", error);
    try {
      abortMergeIfNeeded();
    } catch {
      console.warn("⚠️ Could not abort the in-progress merge automatically");
    }
    try {
      run("git", ["checkout", originalBranch]);
    } catch {
      console.warn(`⚠️ Could not return to ${originalBranch}`);
    }
    process.exit(1);
  }
}

main().catch((error: unknown) => {
  console.error("\n❌ Release failed", error);
  process.exit(1);
});
