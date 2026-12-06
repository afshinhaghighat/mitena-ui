/**
 * Installs the packed @motifspan/* packages into small, real consumer apps and
 * checks that each one builds and behaves as documented:
 *
 *   react-vite    React + Vite bundle with styles, tokens and components
 *   tailwind-vite Tailwind CSS v4 entry: theme utilities, ms-* variants, layered components
 *   astro-static  Astro components with zero client JavaScript
 *   astro-react   Astro components next to a hydrated React island
 *   astro-interactive  Dialog and Tabs hydrated by the Alpine + HTMX client layer
 *   astro-alpine  The Alpine plugin through Astro's Alpine integration
 *   plain-html    @motifspan/dom + styles bundled, plus the no-build CDN files
 *   vue-vite      Vue SFC app bundled with Vite, plus Vue server rendering
 *   angular-ssr   The partial-compiled Angular build, linked and server-rendered
 *   node-ssr      Every package imports without a DOM; React renders to a string
 *
 * Usage: node scripts/consumer-fixtures.ts [fixture...] [--keep]
 * Run `pnpm build` first. Fixtures are installed with npm outside the
 * workspace, so nothing resolves through workspace links.
 */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = join(repo, "tests/consumers");
const PACKAGES = ["tokens", "styles", "core", "dom", "react", "astro", "alpine", "vue", "angular", "registry"];
const args = process.argv.slice(2);
const keep = args.includes("--keep");
const all = readdirSync(fixturesDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const selected = args.filter((a) => !a.startsWith("--"));
for (const name of selected) if (!all.includes(name)) throw new Error(`Unknown fixture "${name}". Available: ${all.join(", ")}`);
const fixtures = selected.length ? selected : all;

const work = mkdtempSync(join(tmpdir(), "motifspan-fixtures-"));
const run = (cmd: string, argv: string[], cwd: string) => execFileSync(cmd, argv, { cwd, stdio: "inherit" });

try {
  console.log("▸ Packing packages");
  const tarballs: Record<string, string> = {};
  const dest = join(work, "tarballs");
  mkdirSync(dest);
  for (const name of PACKAGES) {
    const before = new Set(readdirSync(dest));
    execFileSync("pnpm", ["pack", "--pack-destination", dest], { cwd: join(repo, "packages", name), stdio: ["ignore", "ignore", "inherit"] });
    tarballs[`@motifspan/${name}`] = `file:${join(dest, readdirSync(dest).find((f) => !before.has(f))!)}`;
  }

  const failed: string[] = [];
  for (const fixture of fixtures) {
    console.log(`\n▸ ${fixture}`);
    const app = join(work, fixture);
    cpSync(join(fixturesDir, fixture), app, { recursive: true });
    const manifestPath = join(app, "package.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    for (const field of ["dependencies", "devDependencies"]) {
      for (const name of Object.keys(manifest[field] ?? {})) if (tarballs[name]) manifest[field][name] = tarballs[name];
    }
    // Transitive @motifspan dependencies resolve to the same tarballs.
    manifest.overrides = { ...tarballs };
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    try {
      run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], app);
      run("npm", ["run", "--silent", "check"], app);
    } catch {
      failed.push(fixture);
      console.error(`✖ ${fixture} failed`);
    }
  }

  if (failed.length) {
    console.error(`\n${failed.length} of ${fixtures.length} consumer fixture(s) failed: ${failed.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log(`\nAll ${fixtures.length} consumer fixture(s) passed.`);
  }
} finally {
  if (keep) console.log(`Kept ${work}`);
  else rmSync(work, { recursive: true, force: true });
}
