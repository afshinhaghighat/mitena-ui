#!/usr/bin/env node
/**
 * mitena-tokens: validate the bundled tokens, turn a theme override into CSS,
 * import design tokens from Figma or Tokens Studio, export Mitena's tokens for
 * design tools, and generate the Tailwind CSS v4 base bridge.
 *
 *   mitena-tokens validate
 *   mitena-tokens override theme.json [--selector ":root"] [--out theme.css]
 *   mitena-tokens import Light.tokens.json Dark.tokens.json [--name acme] [--out acme.theme.json] [--css acme.css]
 *   mitena-tokens export [--format dtcg|tokens-studio] [--theme light|dark] [--brand mitena] [--out file.json]
 *   mitena-tokens tailwind-base [--brand blue] [--accent amber] [--neutral gray] [--out tailwind-base.css]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { buildOverrideCss, isSupportedOverride, SUPPORTED_OVERRIDE_FORMATS, type ThemeOverride } from "./css.ts";
import { exportTokens, importTokens, type TokenFileFormat } from "./figma.ts";
import { buildTailwindBaseCss } from "./tailwind.ts";
import { formatDiagnostic, validateTokens } from "./validate.ts";
import { sources } from "./sources.ts";
import type { ThemeName } from "./types.ts";

const [command, ...rest] = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--selector", "--out", "--css", "--name", "--mode", "--format", "--theme", "--brand", "--accent", "--neutral"]);
const flag = (name: string) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : undefined;
};
const positional = rest.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.has(rest[i - 1] ?? ""));
const write = (text: string, out = flag("--out")) => (out ? writeFileSync(out, text) : process.stdout.write(text));

const USAGE = `mitena-tokens <command>

  validate                         Check references, types and contrast of the bundled tokens
  override <theme.json>            Turn a theme override into CSS
      [--selector <css>] [--out <file.css>]
  import <file.json> [more...]     Import Figma variables, Tokens Studio or DTCG files as an override
      [--name <brand>] [--mode light|dark] [--out <theme.json>] [--css <theme.css>] [--selector <css>]
  export                           Export Mitena's tokens for Figma or Tokens Studio
      [--format dtcg|tokens-studio] [--theme light|dark] [--brand mitena] [--out <file.json>]
  tailwind-base                    Generate CSS that puts your Tailwind theme under Mitena UI
      [--brand blue] [--accent amber] [--neutral gray] [--out <file.css>]
`;

if (command === "validate") {
  const diagnostics = validateTokens(sources);
  diagnostics.forEach((d) => console.log(formatDiagnostic(d)));
  process.exit(diagnostics.some((d) => d.level === "error") ? 1 : 0);
} else if (command === "override") {
  const file = positional[0];
  if (!file) {
    console.error("Usage: mitena-tokens override <theme.json> [--selector <css>] [--out <file.css>]");
    process.exit(2);
  }
  const override = JSON.parse(readFileSync(file, "utf8")) as ThemeOverride | { mitena?: string };
  if (!isSupportedOverride(override)) {
    console.error(`Unsupported override format "${override.mitena}". This version reads formats ${SUPPORTED_OVERRIDE_FORMATS.join(", ")}.`);
    process.exit(1);
  }
  const selector = flag("--selector");
  write(buildOverrideCss(override, selector ? { selector } : {}));
} else if (command === "import") {
  if (!positional.length) {
    console.error("Usage: mitena-tokens import <file.json> [more files] [--name <brand>] [--out <theme.json>] [--css <theme.css>]");
    process.exit(2);
  }
  const files = positional.map((path) => ({ name: basename(path), data: JSON.parse(readFileSync(path, "utf8")) as unknown }));
  const mode = flag("--mode") as ThemeName | undefined;
  const { override, report } = importTokens(files, sources, { name: flag("--name") ?? "imported", ...(mode ? { mode } : {}) });
  const json = JSON.stringify(override, null, 2) + "\n";
  const out = flag("--out");
  if (out) writeFileSync(out, json);
  const cssOut = flag("--css");
  if (cssOut) {
    const selector = flag("--selector");
    writeFileSync(cssOut, buildOverrideCss(override, selector ? { selector } : {}));
  }
  if (!out && !cssOut) process.stdout.write(json);
  const log = (line: string) => console.error(line);
  log(`\nRead ${files.length} ${report.format === "dtcg" ? "DTCG" : "Tokens Studio"} file(s): ${report.mapped.length} tokens mapped, ${report.unmapped.length} not matched.`);
  const bySection = new Map<string, number>();
  for (const m of report.mapped) bySection.set(m.section, (bySection.get(m.section) ?? 0) + 1);
  if (bySection.size) log(`  ${[...bySection].map(([s, n]) => `${s}: ${n}`).join(" · ")}`);
  for (const u of report.unmapped.slice(0, 20)) log(`  ? ${u.source}${u.suggestions.length ? `  (did you mean ${u.suggestions.join(", ")}?)` : ""}`);
  if (report.unmapped.length > 20) log(`  … and ${report.unmapped.length - 20} more`);
  for (const w of report.warnings) log(`  ! ${w}`);
} else if (command === "export") {
  const format = (flag("--format") ?? "dtcg") as TokenFileFormat;
  if (format !== "dtcg" && format !== "tokens-studio") {
    console.error('--format must be "dtcg" or "tokens-studio".');
    process.exit(2);
  }
  const theme = (flag("--theme") ?? "light") as ThemeName;
  write(JSON.stringify(exportTokens(sources, { format, theme, brand: flag("--brand") ?? "mitena" }), null, 2) + "\n");
} else if (command === "tailwind-base") {
  write(buildTailwindBaseCss(sources, { brand: flag("--brand") ?? "blue", accent: flag("--accent") ?? "amber", neutral: flag("--neutral") ?? "gray" }));
} else {
  (command ? console.error : console.log)(USAGE);
  process.exit(command && command !== "help" && command !== "--help" ? 2 : 0);
}
