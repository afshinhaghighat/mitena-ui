/**
 * Publishes the current version: a v<version> tag and GitHub Release whose
 * notes come from CHANGELOG.md, plus the npm packages when publishing is on.
 *
 * Safe to run on every push to prod. It creates a GitHub Release for each
 * changelog entry that has none yet:
 *   - the current version is tagged at the commit being built (GITHUB_SHA);
 *   - an older version is released only if its v<version> tag already exists.
 *
 * Environment:
 *   GH_TOKEN      token for the GitHub CLI (the workflow's GITHUB_TOKEN)
 *   GITHUB_SHA    commit to tag (set by GitHub Actions; defaults to HEAD)
 *   NPM_PUBLISH   "true" to also run `changeset publish` (trusted publishing in CI,
 *                 your `npm login` when run by hand)
 *
 * Usage: node scripts/release.ts [--dry-run]
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { releases } from "./changelog.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GITHUB_REPO = process.env.GITHUB_REPOSITORY ?? "afshinhaghighat/mitena-ui";
const dryRun = process.argv.includes("--dry-run");
const current = JSON.parse(readFileSync(join(repo, "packages/core/package.json"), "utf8")).version as string;
const sha = process.env.GITHUB_SHA ?? execFileSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8" }).trim();

const sh = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: repo, stdio: "inherit" });
const ok = (args: string[]) => {
  try {
    execFileSync("gh", args, { cwd: repo, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const hasRelease = (tag: string) => ok(["api", `repos/${GITHUB_REPO}/releases/tags/${tag}`]);
const hasTag = (tag: string) => ok(["api", `repos/${GITHUB_REPO}/git/ref/tags/${tag}`]);

if (process.env.NPM_PUBLISH === "true") {
  console.log(`Publishing ${current} to npm`);
  if (!dryRun) {
    sh("pnpm", ["build"]);
    sh("pnpm", ["exec", "changeset", "publish", "--no-git-tag"]);
  }
}

const notesDir = mkdtempSync(join(tmpdir(), "mitena-release-"));
for (const { version, notes } of releases(readFileSync(join(repo, "CHANGELOG.md"), "utf8"))) {
  const tag = `v${version}`;
  if (hasRelease(tag)) continue;
  const isCurrent = version === current;
  if (!isCurrent && !hasTag(tag)) {
    console.log(`Skipping ${tag}: no tag and not the current version.`);
    continue;
  }
  const notesFile = join(notesDir, `${tag}.md`);
  writeFileSync(notesFile, notes + "\n");
  const args = ["release", "create", tag, "--title", tag, "--notes-file", notesFile, `--latest=${isCurrent}`];
  if (isCurrent && !hasTag(tag)) args.push("--target", sha);
  if (version.includes("-")) args.push("--prerelease");
  console.log(`${dryRun ? "[dry run] " : ""}gh ${args.join(" ")}`);
  if (!dryRun) sh("gh", args);
}
