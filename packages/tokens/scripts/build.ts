/**
 * Validates the token sources and writes dist/tokens.css and dist/tokens.json.
 * `--check` validates only. Runs on Node 22+ with built-in type stripping.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCss, formatDiagnostic, resolvedTheme, sources, validateTokens } from "../src/index.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const diagnostics = validateTokens(sources);
for (const d of diagnostics) console[d.level === "error" ? "error" : "warn"](formatDiagnostic(d));
const errors = diagnostics.filter((d) => d.level === "error");
if (errors.length) {
  console.error(`\n${errors.length} token error(s). Fix the sources in src/sources and run again.`);
  process.exit(1);
}
console.log(`Tokens valid: ${Object.keys(sources.brands).length} brands × 2 themes, all contrast pairs pass.`);
if (process.argv.includes("--check")) process.exit(0);

const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, "tokens.css"), buildCss(sources));

const json: Record<string, Record<string, Record<string, string | number>>> = {};
for (const brand of Object.keys(sources.brands)) {
  json[brand] = { light: resolvedTheme(sources, brand, "light"), dark: resolvedTheme(sources, brand, "dark") };
}
writeFileSync(join(dist, "tokens.json"), JSON.stringify({ version: 1, brands: json }, null, 2) + "\n");
console.log("Wrote dist/tokens.css and dist/tokens.json");
