/**
 * Applies pending changesets and writes the release entry in CHANGELOG.md.
 *
 * 1. Runs `changeset version`, which bumps every @mitena-ui/* package and the
 *    docs site to the same new version and writes each package's CHANGELOG.md.
 * 2. Keeps version-coupled data in step: the registry's own version and the
 *    supported range in the extension example's registry.
 * 3. Merges the new per-package sections into one entry at the top of the
 *    root CHANGELOG.md.
 *
 * Usage: pnpm version-packages   (needs GITHUB_TOKEN for pull request links)
 * The Release workflow runs this inside the "Version packages" pull request.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeChanges, parseSection, prependRelease, renderRelease, sectionFor } from "./changelog.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GITHUB_REPO = "afshinhaghighat/mitena-ui";
const readJson = (path: string) => JSON.parse(readFileSync(join(repo, path), "utf8"));
const writeJson = (path: string, data: unknown) => writeFileSync(join(repo, path), JSON.stringify(data, null, 2) + "\n");
const version = () => readJson("packages/core/package.json").version as string;

const before = version();
execFileSync("pnpm", ["exec", "changeset", "version"], { cwd: repo, stdio: "inherit" });
const after = version();
if (after === before) {
  console.log(`No version change (still ${after}).`);
  process.exit(0);
}

const registry = readJson("packages/registry/src/data/registry.json");
registry.version = after;
writeJson("packages/registry/src/data/registry.json", registry);

const extension = readJson("examples/acme-extension/registry.json");
extension.extends.range = `^${after}`;
writeJson("examples/acme-extension/registry.json", extension);

const dirs = [...readdirSync(join(repo, "packages")).map((name) => `packages/${name}`), "apps/docs"];
const lists = dirs
  .filter((dir) => existsSync(join(repo, dir, "CHANGELOG.md")))
  .map((dir) => {
    const name = readJson(`${dir}/package.json`).name as string;
    return parseSection(sectionFor(readFileSync(join(repo, dir, "CHANGELOG.md"), "utf8"), after), name);
  });

const entry = renderRelease({
  version: after,
  date: new Date().toISOString().slice(0, 10),
  repo: GITHUB_REPO,
  changes: mergeChanges(lists),
  allPackages: dirs.length,
});
const changelogPath = join(repo, "CHANGELOG.md");
writeFileSync(changelogPath, prependRelease(readFileSync(changelogPath, "utf8"), entry));
console.log(`Versioned ${before} → ${after} and updated CHANGELOG.md.`);
