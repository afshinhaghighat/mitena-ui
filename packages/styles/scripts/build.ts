/**
 * Builds @motifspan/styles:
 *   dist/motifspan.css        tokens + base + every component (most apps want this)
 *   dist/tokens.css           tokens only
 *   dist/base.css             opt-in typography/focus defaults for .ms-root
 *   dist/components/*.css     one file per area for selective imports
 *   dist/reset.css            opt-in global reset
 *   dist/tailwind.css         Tailwind CSS v4 entry: components in layer(components), theme and variants
 *   dist/tailwind-theme.css   Tailwind CSS v4 @theme mapped to Motifspan tokens
 *   dist/variants.css         Tailwind CSS v4 custom variants (ms-dark, ms-open, ms-selected, …)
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

// Tailwind v4: expose semantic roles and brand ramps as theme variables that
// point at the Motifspan custom properties, so utilities follow every theme
// and brand scope on the page.
const roles = flatten(sources.themes.light).map((t) => t.path).filter((p) => !p.startsWith("shadow") && p !== "backdrop");
const steps = (ramp: string) => Object.keys((sources.brands.motif as { ramps: Record<string, Record<string, unknown>> }).ramps[ramp] ?? {}).filter((k) => /^\d+$/.test(k));
const ramp = (name: string) => steps(name).map((step) => `  --color-ms-${name}-${step}: var(--ms-${name}-${step});`);
const theme = [
  "/* Motifspan UI · Tailwind CSS v4 theme. Utilities such as bg-ms-action, text-ms-text-muted,",
  "   bg-ms-brand-600, rounded-ms-surface and font-ms-heading read the live --ms-* variables. */",
  "@theme inline {",
  ...roles.map((r) => `  --color-ms-${r}: var(--ms-${r});`),
  ...ramp("brand"),
  ...ramp("accent"),
  ...ramp("neutral"),
  ...["none", "xs", "sm", "md", "lg", "xl", "full", "control", "surface"].map((r) => `  --radius-ms-${r}: var(--ms-radius-${r});`),
  "  --font-ms-body: var(--ms-font-body);",
  "  --font-ms-heading: var(--ms-font-heading);",
  "  --font-ms-mono: var(--ms-font-mono);",
  "}",
  "",
];
writeFileSync(join(dist, "tailwind-theme.css"), theme.join("\n"));

// Custom variants that follow Motifspan's markup contract and controllers.
const variants: [string, string][] = [
  ["ms-rtl", "&:where([dir=rtl], [dir=rtl] *)"],
  ["ms-ltr", "&:where([dir=ltr], [dir=ltr] *)"],
  ["ms-open", "&:is([open], [data-open], [data-state=open], [aria-expanded=true])"],
  ["ms-closed", "&:not([open], [data-open], [data-state=open], [aria-expanded=true])"],
  ["ms-group-open", "&:where([open] *, [data-open] *, [data-state=open] *)"],
  ["ms-expanded", "&[aria-expanded=true]"],
  ["ms-selected", "&:is([aria-selected=true], [aria-current]:not([aria-current=false]), [aria-pressed=true])"],
  ["ms-checked", "&:is(:checked, [aria-checked=true], [data-state=checked])"],
  ["ms-invalid", "&:is(:user-invalid, [aria-invalid=true])"],
  ["ms-disabled", "&:is(:disabled, [aria-disabled=true], [data-disabled])"],
  ["ms-busy", "&[aria-busy=true]"],
  ["ms-scroll-locked", "&:where([data-ms-scroll-lock], [data-ms-scroll-lock] *)"],
];
const variantCss = [
  "/* Motifspan UI · Tailwind CSS v4 variants. Use them as ms-dark:, ms-open:, ms-selected:, ms-rtl: and so on. */",
  // ms-dark also matches data-ms-theme="auto" when the system prefers dark.
  "@custom-variant ms-dark {",
  "  &:where([data-ms-theme=dark], [data-ms-theme=dark] *) { @slot; }",
  "  @media (prefers-color-scheme: dark) { &:where([data-ms-theme=auto], [data-ms-theme=auto] *) { @slot; } }",
  "}",
  "@custom-variant ms-light {",
  "  &:where([data-ms-theme=light], [data-ms-theme=light] *) { @slot; }",
  "  @media (prefers-color-scheme: light) { &:where([data-ms-theme=auto], [data-ms-theme=auto] *) { @slot; } }",
  "}",
  ...variants.map(([name, selector]) => `@custom-variant ${name} (${selector});`),
  ...Object.keys(sources.brands).map((b) => `@custom-variant ms-brand-${b} (&:where([data-ms-brand=${b}], [data-ms-brand=${b}] *));`),
  "",
];
writeFileSync(join(dist, "variants.css"), variantCss.join("\n"));

// One-line setup: components inside Tailwind's components layer (so utilities
// always win), plus the theme and variants.
writeFileSync(join(dist, "tailwind.css"), [
  "/* Motifspan UI · Tailwind CSS v4 entry. Use after @import \"tailwindcss\";",
  "   Component CSS sits inside the components layer, so utility classes override it. */",
  '@import "./motifspan.css" layer(components);',
  '@import "./tailwind-theme.css";',
  '@import "./variants.css";',
  "",
].join("\n"));

const kb = (s: string) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} kB`;
console.log(`Wrote dist/motifspan.css (${kb(all)}), ${components.length} component files, tokens, base, reset and Tailwind entries.`);
