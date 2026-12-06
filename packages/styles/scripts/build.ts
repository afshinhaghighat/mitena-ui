/**
 * Builds @mitena-ui/styles:
 *   dist/mitena.css        tokens + base + every component (most apps want this)
 *   dist/tokens.css           tokens only
 *   dist/base.css             opt-in typography/focus defaults for .mi-root
 *   dist/components/*.css     one file per area for selective imports
 *   dist/reset.css            opt-in global reset
 *   dist/tailwind.css         Tailwind CSS v4 entry: components in layer(components), theme and variants
 *   dist/tailwind-theme.css   Tailwind CSS v4 @theme mapped to Mitena tokens
 *   dist/variants.css         Tailwind CSS v4 custom variants (mi-dark, mi-open, mi-selected, …)
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCss, LAYER_ORDER, sources, flatten } from "@mitena-ui/tokens";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");
mkdirSync(join(dist, "components"), { recursive: true });

const header = (name: string) => `/* Mitena UI ${name} · MIT © Afshin Haghighatnia · https://afshin.dev */\n${LAYER_ORDER}\n`;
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
writeFileSync(join(dist, "mitena.css"), all);

// Tailwind v4: expose semantic roles and brand ramps as theme variables that
// point at the Mitena custom properties, so utilities follow every theme
// and brand scope on the page.
const roles = flatten(sources.themes.light).map((t) => t.path).filter((p) => !p.startsWith("shadow") && p !== "backdrop");
const steps = (ramp: string) => Object.keys((sources.brands.mitena as { ramps: Record<string, Record<string, unknown>> }).ramps[ramp] ?? {}).filter((k) => /^\d+$/.test(k));
const ramp = (name: string) => steps(name).map((step) => `  --color-mi-${name}-${step}: var(--mi-${name}-${step});`);
const theme = [
  "/* Mitena UI · Tailwind CSS v4 theme. Utilities such as bg-mi-action, text-mi-text-muted,",
  "   bg-mi-brand-600, rounded-mi-surface and font-mi-heading read the live --mi-* variables. */",
  "@theme inline {",
  ...roles.map((r) => `  --color-mi-${r}: var(--mi-${r});`),
  ...ramp("brand"),
  ...ramp("accent"),
  ...ramp("neutral"),
  ...["none", "xs", "sm", "md", "lg", "xl", "full", "control", "surface"].map((r) => `  --radius-mi-${r}: var(--mi-radius-${r});`),
  "  --font-mi-body: var(--mi-font-body);",
  "  --font-mi-heading: var(--mi-font-heading);",
  "  --font-mi-mono: var(--mi-font-mono);",
  "}",
  "",
];
writeFileSync(join(dist, "tailwind-theme.css"), theme.join("\n"));

// Custom variants that follow Mitena's markup contract and controllers.
const variants: [string, string][] = [
  ["mi-rtl", "&:where([dir=rtl], [dir=rtl] *)"],
  ["mi-ltr", "&:where([dir=ltr], [dir=ltr] *)"],
  ["mi-open", "&:is([open], [data-open], [data-state=open], [aria-expanded=true])"],
  ["mi-closed", "&:not([open], [data-open], [data-state=open], [aria-expanded=true])"],
  ["mi-group-open", "&:where([open] *, [data-open] *, [data-state=open] *)"],
  ["mi-expanded", "&[aria-expanded=true]"],
  ["mi-selected", "&:is([aria-selected=true], [aria-current]:not([aria-current=false]), [aria-pressed=true])"],
  ["mi-checked", "&:is(:checked, [aria-checked=true], [data-state=checked])"],
  ["mi-invalid", "&:is(:user-invalid, [aria-invalid=true])"],
  ["mi-disabled", "&:is(:disabled, [aria-disabled=true], [data-disabled])"],
  ["mi-busy", "&[aria-busy=true]"],
  ["mi-scroll-locked", "&:where([data-mi-scroll-lock], [data-mi-scroll-lock] *)"],
];
const variantCss = [
  "/* Mitena UI · Tailwind CSS v4 variants. Use them as mi-dark:, mi-open:, mi-selected:, mi-rtl: and so on. */",
  // mi-dark also matches data-mi-theme="auto" when the system prefers dark.
  "@custom-variant mi-dark {",
  "  &:where([data-mi-theme=dark], [data-mi-theme=dark] *) { @slot; }",
  "  @media (prefers-color-scheme: dark) { &:where([data-mi-theme=auto], [data-mi-theme=auto] *) { @slot; } }",
  "}",
  "@custom-variant mi-light {",
  "  &:where([data-mi-theme=light], [data-mi-theme=light] *) { @slot; }",
  "  @media (prefers-color-scheme: light) { &:where([data-mi-theme=auto], [data-mi-theme=auto] *) { @slot; } }",
  "}",
  ...variants.map(([name, selector]) => `@custom-variant ${name} (${selector});`),
  ...Object.keys(sources.brands).map((b) => `@custom-variant mi-brand-${b} (&:where([data-mi-brand=${b}], [data-mi-brand=${b}] *));`),
  "",
];
writeFileSync(join(dist, "variants.css"), variantCss.join("\n"));

// One-line setup: components inside Tailwind's components layer (so utilities
// always win), plus the theme and variants.
writeFileSync(join(dist, "tailwind.css"), [
  "/* Mitena UI · Tailwind CSS v4 entry. Use after @import \"tailwindcss\";",
  "   Component CSS sits inside the components layer, so utility classes override it. */",
  '@import "./mitena.css" layer(components);',
  '@import "./tailwind-theme.css";',
  '@import "./variants.css";',
  "",
].join("\n"));

const kb = (s: string) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} kB`;
console.log(`Wrote dist/mitena.css (${kb(all)}), ${components.length} component files, tokens, base, reset and Tailwind entries.`);
