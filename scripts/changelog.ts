/**
 * Helpers for the project changelog (CHANGELOG.md at the repository root).
 *
 * Changesets writes one CHANGELOG.md per package. All @mitena-ui/* packages
 * and the docs site share one version, so the root changelog merges those
 * per-package sections into a single entry per release, with each change
 * listed once and the packages it touched named after it.
 */

export type Kind = "major" | "minor" | "patch";

export interface Change {
  kind: Kind;
  /** The markdown bullet without its leading "- ", continuation lines kept. */
  text: string;
  packages: string[];
}

const HEADINGS: Record<string, Kind> = {
  "Major Changes": "major",
  "Minor Changes": "minor",
  "Patch Changes": "patch",
};

const TITLES: Record<Kind, string> = {
  major: "Breaking changes",
  minor: "Features",
  patch: "Fixes and improvements",
};

/** Returns the body of the `## <version>` section of a changelog, or "" when it has none. */
export function sectionFor(changelog: string, version: string): string {
  const lines = changelog.split("\n");
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start === -1) return "";
  let end = lines.findIndex((line, i) => i > start && line.startsWith("## "));
  if (end === -1) end = lines.length;
  return lines.slice(start + 1, end).join("\n");
}

/** Dependency-only lines ("Updated dependencies", or a bare "@scope/name@1.2.3") are not changes of their own. */
const isDependencyBump = (text: string) => text.startsWith("Updated dependencies") || /^@[\w.-]+\/[\w.-]+@\d/.test(text);

/** Parses the bullets of one package's release section. Dependency bumps are skipped. */
export function parseSection(section: string, pkg: string): Change[] {
  const changes: Change[] = [];
  let kind: Kind | undefined;
  let current: Change | undefined;
  for (const line of section.split("\n")) {
    const heading = /^### (.+)$/.exec(line.trim());
    if (heading) {
      kind = HEADINGS[heading[1]!];
      current = undefined;
      continue;
    }
    if (!kind) continue;
    if (line.startsWith("- ")) {
      current = { kind, text: line.slice(2).trimEnd(), packages: [pkg] };
      if (isDependencyBump(current.text)) current = undefined;
      else changes.push(current);
    } else if (current && /^\s+\S/.test(line)) {
      current.text += "\n" + line.trimEnd();
    }
  }
  return changes;
}

/** Merges the changes of several packages, listing a change once with every package it touched. */
export function mergeChanges(lists: Change[][]): Change[] {
  const byText = new Map<string, Change>();
  for (const change of lists.flat()) {
    const seen = byText.get(change.text);
    if (seen) {
      if (!seen.packages.includes(change.packages[0]!)) seen.packages.push(...change.packages);
    } else {
      byText.set(change.text, { ...change, packages: [...change.packages] });
    }
  }
  return [...byText.values()];
}

const short = (pkg: string) => (pkg === "@mitena-apps/docs" ? "docs site" : pkg.replace("@mitena-ui/", ""));

/** Renders one release entry for the root changelog. */
export function renderRelease(options: { version: string; date: string; repo: string; changes: Change[]; allPackages: number }): string {
  const { version, date, repo, changes, allPackages } = options;
  const out = [`## [${version}](https://github.com/${repo}/releases/tag/v${version}) - ${date}`, ""];
  for (const kind of ["major", "minor", "patch"] as const) {
    const group = changes.filter((change) => change.kind === kind);
    if (!group.length) continue;
    out.push(`### ${TITLES[kind]}`, "");
    for (const change of group) {
      const [first, ...rest] = change.text.split("\n");
      const scope = change.packages.length >= allPackages ? "" : ` (${change.packages.map(short).sort().map((p) => `\`${p}\``).join(", ")})`;
      out.push(`- ${first}${scope}`, ...rest);
    }
    out.push("");
  }
  if (!changes.length) out.push("Version bump only: no package has user-facing changes.", "");
  return out.join("\n");
}

/** Inserts a release entry above the newest one, keeping the file's introduction on top. */
export function prependRelease(changelog: string, entry: string): string {
  const index = changelog.search(/^## /m);
  if (index === -1) return changelog.trimEnd() + "\n\n" + entry.trimEnd() + "\n";
  return changelog.slice(0, index) + entry.trimEnd() + "\n\n" + changelog.slice(index);
}

/** Lists every release in the root changelog, oldest first, with the notes under each heading. */
export function releases(changelog: string): { version: string; notes: string }[] {
  const found: { version: string; notes: string }[] = [];
  const parts = changelog.split(/^## /m).slice(1);
  for (const part of parts) {
    const version = /^\[?(\d+\.\d+\.\d+(?:-[\w.]+)?)\]?/.exec(part)?.[1];
    if (!version) continue;
    const notes = part.slice(part.indexOf("\n") + 1).trim();
    found.push({ version, notes });
  }
  return found.reverse();
}
