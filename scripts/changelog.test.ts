import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeChanges, parseSection, prependRelease, releases, renderRelease, sectionFor } from "./changelog.ts";

const react = `# @mitena-ui/react

## 0.8.0

### Minor Changes

- Add the Toast component ([#41](https://github.com/o/r/pull/41))
- Rename \`tone\` to \`variant\` on Badge ([#42](https://github.com/o/r/pull/42))
  Use \`variant="danger"\` in place of \`tone="danger"\`.

### Patch Changes

- Updated dependencies:
  - @mitena-ui/core@0.8.0

## 0.7.0

### Minor Changes

- Older change
`;

const vue = `# @mitena-ui/vue

## 0.8.0

### Minor Changes

- Add the Toast component ([#41](https://github.com/o/r/pull/41))

### Patch Changes

- Fix focus return in Dialog ([#43](https://github.com/o/r/pull/43))
`;

test("sectionFor returns only the requested release", () => {
  const body = sectionFor(react, "0.8.0");
  assert.match(body, /Toast/);
  assert.doesNotMatch(body, /Older change/);
  assert.equal(sectionFor(react, "9.9.9"), "");
});

test("parseSection keeps continuation lines and skips dependency bumps", () => {
  const changes = parseSection(sectionFor(react, "0.8.0"), "@mitena-ui/react");
  assert.equal(changes.length, 2);
  assert.equal(changes[1]!.text.split("\n").length, 2);
  assert.ok(changes.every((c) => c.kind === "minor"));
});

test("parseSection skips bare dependency bullets from fixed-group bumps", () => {
  const section = "\n### Patch Changes\n\n- @mitena-ui/core@0.8.0\n  - @mitena-ui/tokens@0.8.0\n";
  assert.deepEqual(parseSection(section, "@mitena-ui/registry"), []);
});

test("mergeChanges lists a shared change once with every package", () => {
  const merged = mergeChanges([
    parseSection(sectionFor(react, "0.8.0"), "@mitena-ui/react"),
    parseSection(sectionFor(vue, "0.8.0"), "@mitena-ui/vue"),
  ]);
  assert.equal(merged.length, 3);
  assert.deepEqual(merged[0]!.packages, ["@mitena-ui/react", "@mitena-ui/vue"]);
});

test("renderRelease groups by kind and names the packages", () => {
  const merged = mergeChanges([
    parseSection(sectionFor(react, "0.8.0"), "@mitena-ui/react"),
    parseSection(sectionFor(vue, "0.8.0"), "@mitena-ui/vue"),
  ]);
  const entry = renderRelease({ version: "0.8.0", date: "2026-12-07", repo: "o/r", changes: merged, allPackages: 13 });
  assert.match(entry, /^## \[0\.8\.0\]\(https:\/\/github\.com\/o\/r\/releases\/tag\/v0\.8\.0\) - 2026-12-07/);
  assert.match(entry, /### Features\n\n- Add the Toast component .* \(`react`, `vue`\)/);
  assert.match(entry, /### Fixes and improvements\n\n- Fix focus return in Dialog .* \(`vue`\)/);
});

test("prependRelease keeps the introduction and puts the newest release first", () => {
  const file = "# Changelog\n\nIntro.\n\n## [0.7.0](x) - 2026-12-06\n\n- Old\n";
  const next = prependRelease(file, "## [0.8.0](y) - 2026-12-07\n\n- New\n");
  assert.ok(next.startsWith("# Changelog\n\nIntro.\n\n## [0.8.0]"));
  assert.deepEqual(releases(next).map((r) => r.version), ["0.7.0", "0.8.0"]);
  assert.equal(releases(next)[1]!.notes, "- New");
});
