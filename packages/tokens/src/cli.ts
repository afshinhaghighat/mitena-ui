#!/usr/bin/env node
/**
 * mitena-tokens: validate the bundled tokens or turn a theme-editor JSON
 * override into CSS.
 *
 *   mitena-tokens validate
 *   mitena-tokens override theme.json [--selector ":root"] [--out theme.css]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { buildOverrideCss, isSupportedOverride, SUPPORTED_OVERRIDE_FORMATS, type ThemeOverride } from "./css.ts";
import { formatDiagnostic, validateTokens } from "./validate.ts";
import { sources } from "./sources.ts";

const [command, ...rest] = process.argv.slice(2);
const flag = (name: string) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : undefined;
};

if (command === "validate") {
  const diagnostics = validateTokens(sources);
  diagnostics.forEach((d) => console.log(formatDiagnostic(d)));
  process.exit(diagnostics.some((d) => d.level === "error") ? 1 : 0);
} else if (command === "override") {
  const file = rest.find((a) => !a.startsWith("--") && a !== flag("--selector") && a !== flag("--out"));
  if (!file) {
    console.error("Usage: mitena-tokens override <theme.json> [--selector <css>] [--out <file.css>]");
    process.exit(2);
  }
  const override = JSON.parse(readFileSync(file, "utf8")) as ThemeOverride;
  if (!isSupportedOverride(override)) {
    console.error(`Unsupported override format "${override.mitena}". This version reads formats ${SUPPORTED_OVERRIDE_FORMATS.join(", ")}.`);
    process.exit(1);
  }
  const selector = flag("--selector");
  const css = buildOverrideCss(override, selector ? { selector } : {});
  const out = flag("--out");
  if (out) writeFileSync(out, css);
  else process.stdout.write(css);
} else {
  console.log("mitena-tokens <validate | override <theme.json> [--selector <css>] [--out <file>]>");
  process.exit(command ? 2 : 0);
}
