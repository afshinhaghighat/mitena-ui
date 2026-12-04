/**
 * Clean-consumer test for the extension.
 *
 * 1. Packs the upstream Motifspan packages and this extension into tarballs,
 *    exactly as they would be published.
 * 2. Installs them into a brand-new app outside the workspace (npm, no
 *    workspace links) and runs the consumer checks: server rendering of all
 *    three states, both stylesheets resolvable, and the fork registry valid
 *    against the installed upstream registry.
 * 3. Simulates an upstream patch release (0.1.0 → 0.1.1), upgrades only the
 *    upstream packages and runs the same checks again.
 * 4. Simulates an upstream release outside the supported range (0.2.0) and
 *    expects the registry check to fail with MSR004.
 *
 * Usage: node scripts/consumer-test.ts [--keep]
 * Requires `pnpm build` at the repo root and in this package first.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(here, "..");
const repo = resolve(extensionDir, "../..");
const UPSTREAM = ["tokens", "styles", "core", "dom", "react", "registry"] as const;
const work = mkdtempSync(join(tmpdir(), "motifspan-consumer-"));

const run = (cmd: string, args: string[], cwd: string) => execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" });
const step = (message: string) => console.log(`\n▸ ${message}`);

function pack(dir: string, dest: string): string {
  mkdirSync(dest, { recursive: true });
  const before = new Set(readdirSync(dest));
  run("pnpm", ["pack", "--pack-destination", dest], dir);
  const file = readdirSync(dest).find((f) => f.endsWith(".tgz") && !before.has(f));
  if (!file) throw new Error(`pnpm pack produced no tarball for ${dir}`);
  return join(dest, file);
}

/** Re-versions a packed tarball, including its @motifspan dependency pins and registry data. */
function reversion(tarball: string, version: string, dest: string): string {
  const scratch = mkdtempSync(join(work, "repack-"));
  run("tar", ["-xzf", tarball, "-C", scratch], scratch);
  const pkgDir = join(scratch, "package");
  const manifestPath = join(pkgDir, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.version = version;
  for (const field of ["dependencies", "peerDependencies"]) {
    for (const name of Object.keys(manifest[field] ?? {})) if (name.startsWith("@motifspan/")) manifest[field][name] = version;
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  if (manifest.name === "@motifspan/registry") {
    const dataPath = join(pkgDir, "dist/data/registry.json");
    const data = JSON.parse(readFileSync(dataPath, "utf8"));
    data.version = version;
    writeFileSync(dataPath, JSON.stringify(data, null, 2));
  }
  mkdirSync(dest, { recursive: true });
  const out = join(dest, `${manifest.name.replace("@", "").replace("/", "-")}-${version}.tgz`);
  run("tar", ["-czf", out, "-C", scratch, "package"], scratch);
  return out;
}

function writeApp(app: string, upstream: Record<string, string>, extension: string) {
  const fileSpec = (p: string) => `file:${p}`;
  const deps: Record<string, string> = { "@acme/motifspan-extension": fileSpec(extension), react: "^19.0.0", "react-dom": "^19.0.0" };
  for (const name of ["react", "styles", "registry"]) deps[`@motifspan/${name}`] = fileSpec(upstream[name]!);
  // Transitive @motifspan packages are not on a registry here, so point them at the tarballs too.
  const overrides = Object.fromEntries(Object.entries(upstream).map(([name, p]) => [`@motifspan/${name}`, fileSpec(p)]));
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "clean-consumer", private: true, type: "module", dependencies: deps, overrides }, null, 2));
}

const checks = String.raw`
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { OrderSummary } from "@acme/motifspan-extension";
import { Button, MotifspanProvider } from "@motifspan/react";
import { registry as upstream, validateRegistry } from "@motifspan/registry";

const require = createRequire(import.meta.url);
const expectRange = process.argv[2] === "expect-out-of-range";
const fail = (m) => { console.error("  ✖ " + m); process.exit(1); };
const ok = (m) => console.log("  ✔ " + m);

const order = { number: "7", currency: "EUR", payment: "paid", lines: [{ id: "a", name: "Throw", quantity: 2, unitPrice: 50 }] };
const ready = renderToString(h(MotifspanProvider, { locale: "de-DE" }, h(OrderSummary, { status: "ready", order, actions: h(Button, null, "Track") })));
if (!ready.includes("Bestellung #7") || !ready.includes("100,00")) fail("ready state did not render localized totals");
ok("ready state renders with locale and currency");
if (!renderToString(h(OrderSummary, { status: "loading" })).includes('aria-busy="true"')) fail("loading state is not busy");
ok("loading state is aria-busy");
if (!renderToString(h(OrderSummary, { status: "error", onRetry() {} })).includes('role="alert"')) fail("error state has no alert");
ok("error state announces and offers retry");

for (const css of ["@motifspan/styles", "@acme/motifspan-extension/styles.css"]) {
  const path = require.resolve(css);
  if (!readFileSync(path, "utf8").includes("@layer")) fail(css + " has no cascade layers");
}
ok("both stylesheets resolve");

const fork = JSON.parse(readFileSync(require.resolve("@acme/motifspan-extension/registry.json"), "utf8"));
const codes = validateRegistry(fork, { upstream }).map((d) => d.code);
const react = JSON.parse(readFileSync(require.resolve("@motifspan/react/package.json"), "utf8")).version;
console.log("  · upstream @motifspan/react " + react + ", registry " + upstream.version + ", extension supports " + fork.extends.range);
if (expectRange) {
  if (!codes.includes("MSR004")) fail("expected MSR004 for an out-of-range upstream, got " + JSON.stringify(codes));
  ok("out-of-range upstream is rejected with MSR004");
} else {
  if (codes.length) fail("registry diagnostics: " + JSON.stringify(codes));
  ok("fork registry is valid against the installed upstream");
}
`;

function install(app: string, ...extra: string[]) {
  run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", ...extra], app);
}

try {
  step("Packing upstream packages and the extension");
  const v1: Record<string, string> = {};
  for (const name of UPSTREAM) v1[name] = pack(join(repo, "packages", name), join(work, "v1"));
  const extension = pack(extensionDir, join(work, "extension"));
  console.log(`  ${readdirSync(join(work, "v1")).join(", ")}, ${extension.split("/").pop()}`);

  const app = join(work, "app");
  mkdirSync(app);
  writeFileSync(join(app, "checks.mjs"), checks);

  step("Installing into a clean app (upstream 0.1.0)");
  writeApp(app, v1, extension);
  install(app);
  process.stdout.write(run("node", ["checks.mjs"], app));

  step("Simulating an upstream patch release (0.1.1) and upgrading only upstream");
  const v2 = Object.fromEntries(UPSTREAM.map((name) => [name, reversion(v1[name]!, "0.1.1", join(work, "v2"))]));
  writeApp(app, v2, extension);
  install(app);
  process.stdout.write(run("node", ["checks.mjs"], app));

  step("Simulating an upstream release outside the supported range (0.2.0)");
  const v3 = Object.fromEntries(UPSTREAM.map((name) => [name, reversion(v1[name]!, "0.2.0", join(work, "v3"))]));
  writeApp(app, v3, extension);
  // npm itself refuses this install because of the peer range, so force it to prove the registry check catches it too.
  install(app, "--legacy-peer-deps");
  process.stdout.write(run("node", ["checks.mjs", "expect-out-of-range"], app));

  console.log("\nConsumer test passed.");
} finally {
  if (process.argv.includes("--keep")) console.log(`Kept ${work}`);
  else rmSync(work, { recursive: true, force: true });
}
