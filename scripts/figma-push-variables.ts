/**
 * Pushes design-kit/variables/figma-variables.json to a Figma file through the
 * Variables REST API. This is the "separately authorized" step: it never runs
 * in CI, and it needs a personal access token with the file_variables:write
 * scope on a plan that offers the Variables REST API. On other plans, run the
 * plugin in design-kit/plugin instead; it does the same thing from inside Figma.
 *
 *   FIGMA_TOKEN=... FIGMA_FILE_KEY=... node scripts/figma-push-variables.ts [--dry-run]
 *
 * The payload only creates. Run it against a fresh kit file, or use the plugin,
 * which updates existing variables by name.
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const file = resolve(dirname(fileURLToPath(import.meta.url)), "../design-kit/variables/figma-variables.json");
const { $comment, tokensVersion, skipped, ...body } = JSON.parse(readFileSync(file, "utf8"));
const token = process.env.FIGMA_TOKEN;
const fileKey = process.env.FIGMA_FILE_KEY;

console.log(`Motifspan tokens ${tokensVersion}: ${body.variableCollections.length} collections, ${body.variables.length} variables, ${body.variableModeValues.length} mode values (${skipped.length} tokens have no Figma equivalent).`);
if (process.argv.includes("--dry-run")) process.exit(0);
if (!token || !fileKey) {
  console.error("Set FIGMA_TOKEN and FIGMA_FILE_KEY. Nothing was sent.");
  process.exit(2);
}

const response = await fetch(`https://api.figma.com/v1/files/${fileKey}/variables`, {
  method: "POST",
  headers: { "X-Figma-Token": token, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const result = await response.json();
if (!response.ok || result.error) {
  console.error(`Figma refused the payload (${response.status}): ${result.message ?? JSON.stringify(result)}`);
  process.exit(1);
}
console.log("Variables created. Update packages/registry/src/data/figma-links.json once the components are linked.");
