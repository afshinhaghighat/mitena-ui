/**
 * Builds @motifspan/styles:
 *   dist/motifspan.css        tokens + base + every component (most apps want this)
 *   dist/tokens.css           tokens only
 *   dist/base.css             opt-in typography/focus defaults for .ms-root
 *   dist/components/*.css     one file per area for selective imports
 *   dist/reset.css            opt-in global reset
 *   dist/tailwind.css         Tailwind CSS v4 theme entry mapped to Motifspan tokens
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCss, LAYER_ORDER, sources, flatten } from "@motifspan/tokens";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");
mkdirSync(join(dist, "components"), { recursive: true });

const header = (name: string) => `/* Motifspan UI ${name} · MIT © Afshin Haghighatnia · https://afshin.dev */\n${LAYER_ORDER}\n`;
const strip = (css: string) => css.replace(/^@layer [^{]+;\n?/m, "");

const tokens = buildCss(sources);
const base = readFileSync(join(src, "base.css"), "utf8");
const componentFiles = readdirSync(join(src, "components")).filter((f) => f.endsWith(".css")).sort();
const components = componentFiles.map((f) => ({ name: f.replace(/\.css$/, ""), css: readFileSync(join(src, "components", f), "utf8") }));

writeFileSync(join(dist, "tokens.css"), tokens);
writeFileSync(join(dist, "base.css"), header("base") + base);
for (const c of components) writeFileSync(join(dist, "components", `${c.name}.css`), header(c.name) + c.css);
writeFileSync(join(dist, "reset.css"), readFileSync(join(src, "reset.css"), "utf8"));

const all = [header("full bundle"), strip(tokens.replace(/^\/\*.*\*\/\n+/, "")), base, ...components.map((c) => c.css)].join("\n");
writeFileSync(join(dist, "motifspan.css"), all);

// Tailwind v4: expose semantic roles as theme variables that point at the
// Motifspan custom properties, so utilities follow every theme scope.
const roles = flatten(sources.themes.light).map((t) => t.path).filter((p) => !p.startsWith("shadow") && p !== "backdrop");
const lines = [
  "/* Motifspan UI · Tailwind CSS v4 theme entry. Import after tailwindcss and motifspan.css. */",
  "@theme inline {",
  ...roles.map((r) => `  --color-ms-${r}: var(--ms-${r});`),
  "  --radius-ms-control: var(--ms-radius-control);",
  "  --radius-ms-surface: var(--ms-radius-surface);",
  "  --font-ms-body: var(--ms-font-body);",
  "  --font-ms-heading: var(--ms-font-heading);",
  "  --font-ms-mono: var(--ms-font-mono);",
  "}",
  "",
  "@custom-variant ms-dark (&:where([data-ms-theme=dark], [data-ms-theme=dark] *));",
  "",
];
writeFileSync(join(dist, "tailwind.css"), lines.join("\n"));

const kb = (s: string) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} kB`;
console.log(`Wrote dist/motifspan.css (${kb(all)}), ${components.length} component files, tokens, base, reset and tailwind entries.`);
