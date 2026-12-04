#!/usr/bin/env node
/**
 * motifspan-registry — offline registry tooling.
 *
 *   motifspan-registry validate [registry.json] [--root <dir>]
 *   motifspan-registry resolve <figma-fixture.json> --framework react [--registry fork.json]... [--json]
 *   motifspan-registry codeconnect --out <dir> [--links figma-links.json]
 *   motifspan-registry info <id> [--framework react]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { flatten, sources } from "@motifspan/tokens";
import { registry as upstream, figmaLinks } from "./data.ts";
import { generateCodeConnect } from "./codeconnect.ts";
import { formatReport, resolveFigma, type FigmaFixture } from "./resolve.ts";
import { ADAPTERS, type AdapterName, type FigmaLinks, type Registry } from "./types.ts";
import { formatDiagnostic, hasErrors, validateRegistry } from "./validate.ts";

const args = process.argv.slice(2);
const command = args[0];
const values = (name: string) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]!] : []));
const value = (name: string) => values(name)[0];
const positional = args.slice(1).filter((a, i, all) => !a.startsWith("--") && !(all[i - 1]?.startsWith("--") && !["--json"].includes(all[i - 1]!)));
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

function fail(message: string, code = 2): never {
  console.error(message);
  process.exit(code);
}

if (command === "validate") {
  const file = positional[0];
  const target = file ? readJson<Registry>(file) : upstream;
  const root = value("--root");
  const diagnostics = validateRegistry(target, {
    upstream: target.extends ? upstream : undefined,
    fileExists: root ? (p) => existsSync(resolve(root, p)) : undefined,
  });
  for (const d of diagnostics) console.log(formatDiagnostic(d));
  const errors = diagnostics.filter((d) => d.level === "error").length;
  console.log(`\n${target.name}@${target.version}: ${target.components.length} components, ${errors} error(s), ${diagnostics.length - errors} warning(s).`);
  process.exit(errors ? 1 : 0);
} else if (command === "resolve") {
  const file = positional[0] ?? fail("Usage: motifspan-registry resolve <fixture.json> --framework <react|astro|alpine|html|vue|angular>");
  const framework = (value("--framework") ?? "react") as AdapterName;
  if (!(ADAPTERS as readonly string[]).includes(framework)) fail(`Unknown framework "${framework}". Use one of: ${ADAPTERS.join(", ")}.`);
  const forks = values("--registry").map((p) => readJson<Registry>(p));
  const report = resolveFigma(readJson<FigmaFixture>(file), {
    framework,
    registries: [...forks, upstream],
    tokenNames: [
      ...flatten(sources.themes.light).map((t) => t.path),
      ...flatten(sources.brands.motif!.shared).map((t) => t.path),
      ...flatten(sources.primitives).map((t) => t.path.replace(/\./g, "-")),
      ...flatten(sources.components).map((t) => t.path.replace(/\./g, "-")),
    ],
  });
  console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatReport(report));
  process.exit(hasErrors(report.diagnostics) && !args.includes("--allow-unmapped") ? 1 : 0);
} else if (command === "codeconnect") {
  const out = value("--out") ?? fail("Usage: motifspan-registry codeconnect --out <dir> [--links figma-links.json] [--registry r.json]");
  const links = value("--links") ? readJson<FigmaLinks>(value("--links")!) : figmaLinks;
  const target = value("--registry") ? readJson<Registry>(value("--registry")!) : upstream;
  const files = generateCodeConnect(target, links);
  for (const f of files) {
    const path = join(out, f.path);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, f.contents);
  }
  const unresolved = files.filter((f) => f.contents.includes("UNRESOLVED")).length;
  console.log(`Wrote ${files.length} files to ${out}${unresolved ? ` (${unresolved} with unresolved Figma links)` : ""}.`);
} else if (command === "info") {
  const id = positional[0] ?? fail("Usage: motifspan-registry info <id>");
  const entry = upstream.components.find((c) => c.id === id || c.id === `motifspan/${id}`) ?? fail(`No component "${id}".`, 1);
  console.log(`${entry.name} (${entry.id}) — ${entry.status}\n${entry.description}\n`);
  for (const [name, a] of Object.entries(entry.adapters)) {
    console.log(`  ${name.padEnd(8)} ${a?.status.padEnd(12)} ${a?.status === "unavailable" ? (a.note ?? "") : `${a?.export} from ${a?.importPath ?? a?.package}`}`);
  }
} else {
  console.log("motifspan-registry <validate | resolve | codeconnect | info>\nSee https://afshinhaghighat.github.io/motifspan-ui/figma/");
  process.exit(command ? 2 : 0);
}
