import { cssVar, flatten } from "./flatten.ts";
import { resolveTokens } from "./resolve.ts";
import { DEFAULT_BRAND, LAYER_ORDER } from "./css.ts";
import type { TokenSources, TokenType } from "./types.ts";

/**
 * Tailwind CSS v4 bridge, in both directions.
 *
 *  - {@link buildTailwindThemeCss}: Mitena tokens → Tailwind theme variables, so
 *    utilities such as `bg-mi-action`, `rounded-mi-button`, `px-mi-button-padding-x-md`
 *    or `shadow-mi-card` read the live `--mi-*` custom properties.
 *  - {@link buildTailwindBaseCss}: Tailwind theme → Mitena primitives, so a
 *    project's own `@theme` (spacing unit, radii, type scale, fonts, colors)
 *    becomes the base that every Mitena component is built on.
 */

export type TailwindNamespace = "color" | "spacing" | "radius" | "text" | "font-weight" | "shadow" | "leading" | "tracking" | "font";

export interface TailwindThemeEntry {
  /** Tailwind theme variable, e.g. `--radius-mi-button`. */
  variable: string;
  /** Mitena custom property it reads, e.g. `--mi-button-radius`. */
  source: string;
  namespace: TailwindNamespace;
  /** An example utility, e.g. `rounded-mi-button`. */
  utility: string;
}

const UTILITY: Record<TailwindNamespace, string> = {
  color: "bg",
  spacing: "p",
  radius: "rounded",
  text: "text",
  "font-weight": "font",
  shadow: "shadow",
  leading: "leading",
  tracking: "tracking",
  font: "font",
};

function entry(namespace: TailwindNamespace, name: string, source: string): TailwindThemeEntry {
  return { variable: `--${namespace}-mi-${name}`, source, namespace, utility: `${UTILITY[namespace]}-mi-${name}` };
}

/** Removes a property word from a token key: `title-font-size` → `title`, `radius` → ``. */
function strip(key: string, word: string): string {
  return key.split("-" + word).join("").split(word + "-").join("").replace(new RegExp(`^${word}$`), "");
}

/**
 * Where a component or system token lands in Tailwind's theme, or null when
 * Tailwind has no matching namespace (border widths, opacity, durations).
 */
export function tailwindEntryFor(path: string, type: TokenType | undefined): TailwindThemeEntry | null {
  const source = cssVar(path);
  const [group, ...rest] = path.split(".");
  const key = rest.join("-");
  const join = (k: string) => [group, k].filter(Boolean).join("-");
  if (type === "color") return entry("color", join(key), source);
  if (type === "shadow") return entry("shadow", join(strip(key, "shadow")), source);
  if (type === "fontWeight") return entry("font-weight", join(strip(key, "font-weight")), source);
  if (type === "number") return /line-height/.test(key) ? entry("leading", join(strip(key, "line-height")), source) : null;
  if (type !== "dimension") return null;
  if (/border-width|accent-width|indicator-height|ring-width/.test(key) || group === "border-width") return null;
  if (/(^|-)radius$/.test(key) || key === "radius") return entry("radius", join(strip(key, "radius")), source);
  if (/font-size/.test(key)) return entry("text", join(strip(key, "font-size")), source);
  if (/letter-spacing/.test(key)) return entry("tracking", join(strip(key, "letter-spacing")), source);
  return entry("spacing", join(key), source);
}

/** Every Tailwind theme variable that {@link buildTailwindThemeCss} declares. */
export function tailwindThemeEntries(sources: TokenSources): TailwindThemeEntry[] {
  const out: TailwindThemeEntry[] = [];
  // Semantic color roles and brand ramps.
  for (const t of flatten(sources.themes.light)) {
    if (t.path.startsWith("shadow") || t.path === "backdrop") continue;
    out.push(entry("color", t.path, cssVar(t.path)));
  }
  const brand = sources.brands[DEFAULT_BRAND]!;
  for (const ramp of ["brand", "accent", "neutral"] as const) {
    for (const t of flatten(brand.ramps[ramp])) out.push(entry("color", `${ramp}-${t.path}`, cssVar(`${ramp}.${t.path}`)));
  }
  // Primitive scales.
  const prims = flatten(sources.primitives);
  for (const t of prims) {
    const [head, second, third] = t.path.split(".");
    if (head === "space") out.push(entry("spacing", second!, cssVar(t.path)));
    else if (head === "radius") out.push(entry("radius", second!, cssVar(t.path)));
    else if (head === "font" && second === "size") out.push(entry("text", third!, cssVar(t.path)));
    else if (head === "font" && second === "weight") out.push(entry("font-weight", third!, cssVar(t.path)));
    else if (head === "leading") out.push(entry("leading", second!, cssVar(t.path)));
    else if (head === "tracking") out.push(entry("tracking", second!, cssVar(t.path)));
  }
  // Brand-wide shared roles.
  out.push(entry("radius", "control", "--mi-radius-control"), entry("radius", "surface", "--mi-radius-surface"));
  out.push(entry("font", "body", "--mi-font-body"), entry("font", "heading", "--mi-font-heading"), entry("font", "mono", "--mi-font-mono"));
  // System roles: shadows and control sizing.
  for (const t of flatten(sources.system)) {
    const [head, name] = t.path.split(".");
    if (head === "shadow") out.push(entry("shadow", name!, cssVar(t.path)));
    else if (head === "control" || head === "inset") {
      const e = tailwindEntryFor(t.path, t.type);
      if (e) out.push(e);
    }
  }
  // Component tokens.
  for (const t of flatten(sources.components)) {
    const e = tailwindEntryFor(t.path, t.type);
    if (e) out.push(e);
  }
  const seen = new Set<string>();
  return out.filter((e) => (seen.has(e.variable) ? false : (seen.add(e.variable), true)));
}

/** `tailwind-theme.css`: Mitena tokens exposed as Tailwind CSS v4 theme variables. */
export function buildTailwindThemeCss(sources: TokenSources): string {
  const entries = tailwindThemeEntries(sources);
  const lines = [
    "/* Mitena UI · Tailwind CSS v4 theme. Generated from @mitena-ui/tokens; do not edit by hand.",
    "   Every utility reads a live --mi-* variable, so it follows themes, brands and overrides:",
    "   bg-mi-action, text-mi-text-muted, rounded-mi-button, px-mi-button-padding-x-md,",
    "   h-mi-input-height, shadow-mi-card, text-mi-card-title, font-mi-button and more. */",
    "@theme inline {",
  ];
  let last = "";
  for (const e of entries) {
    if (e.namespace !== last) lines.push(`  /* ${e.namespace} */`);
    last = e.namespace;
    lines.push(`  ${e.variable}: var(${e.source});`);
  }
  lines.push("}", "");
  return lines.join("\n");
}

// --- Tailwind theme → Mitena ----------------------------------------------

export interface TailwindBaseOptions {
  /** Tailwind color family for the brand ramp. Default `blue`. */
  brand?: string;
  /** Tailwind color family for the accent ramp. Default `amber`. */
  accent?: string;
  /** Tailwind color family for neutrals. Default `gray`. */
  neutral?: string;
  /** Map Tailwind's font-sans to the heading font as well as the body font. Default true. */
  headingFromSans?: boolean;
}

const TW_STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

/** Tailwind CSS v4 default theme values, used as fallbacks when a variable is not emitted. */
const TW_RADIUS: Record<string, [string, string]> = {
  xs: ["--radius-xs", "0.125rem"],
  sm: ["--radius-md", "0.375rem"],
  md: ["--radius-lg", "0.5rem"],
  lg: ["--radius-2xl", "1rem"],
  xl: ["--radius-3xl", "1.5rem"],
};
const TW_TEXT: Record<string, [string, string]> = {
  xs: ["--text-xs", "0.75rem"],
  sm: ["--text-sm", "0.875rem"],
  md: ["--text-base", "1rem"],
  lg: ["--text-lg", "1.125rem"],
  xl: ["--text-xl", "1.25rem"],
  "2xl": ["--text-2xl", "1.5rem"],
  "3xl": ["--text-4xl", "2.25rem"],
  "4xl": ["--text-5xl", "3rem"],
};
const TW_WEIGHT: Record<string, [string, string]> = {
  regular: ["--font-weight-normal", "400"],
  medium: ["--font-weight-medium", "500"],
  semibold: ["--font-weight-semibold", "600"],
  bold: ["--font-weight-bold", "700"],
};
const TW_LEADING: Record<string, [string, string]> = {
  tight: ["--leading-tight", "1.25"],
  snug: ["--leading-snug", "1.375"],
  normal: ["--leading-normal", "1.5"],
  relaxed: ["--leading-relaxed", "1.625"],
};
const TW_TRACKING: Record<string, [string, string]> = {
  tight: ["--tracking-tight", "-0.025em"],
  normal: ["--tracking-normal", "0em"],
  wide: ["--tracking-wide", "0.025em"],
  wider: ["--tracking-wider", "0.05em"],
};

/**
 * `tailwind-base.css`: puts Tailwind's theme underneath Mitena. Primitives
 * (spacing, radii, type scale, weights, fonts) and the default brand's color
 * ramps read Tailwind theme variables, so changing `--spacing`, `--radius-lg`,
 * `--font-sans` or `--color-blue-600` in your `@theme` restyles every Mitena
 * component. Semantic roles, system roles and component tokens keep working on
 * top, and the output sits in the `mitena.overrides` layer inside Tailwind's
 * `components` layer.
 */
export function buildTailwindBaseCss(sources: TokenSources, options: TailwindBaseOptions = {}): string {
  const { brand = "blue", accent = "amber", neutral = "gray", headingFromSans = true } = options;
  const v = (name: string, fallback: string) => `var(${name}, ${fallback})`;
  const prim: string[] = [];
  for (const t of flatten(sources.primitives)) {
    const [head, second, third] = t.path.split(".");
    const name = cssVar(t.path);
    if (head === "space") {
      const n = Number(second!.replace("-", "."));
      prim.push(`    ${name}: ${n === 0 ? "0px" : `calc(var(--spacing, 0.25rem) * ${n})`};`);
    } else if (head === "radius" && TW_RADIUS[second!]) {
      const [tw, fb] = TW_RADIUS[second!]!;
      prim.push(`    ${name}: ${v(tw, fb)};`);
    } else if (head === "font" && second === "size" && TW_TEXT[third!]) {
      const [tw, fb] = TW_TEXT[third!]!;
      prim.push(`    ${name}: ${v(tw, fb)};`);
    } else if (head === "font" && second === "weight" && TW_WEIGHT[third!]) {
      const [tw, fb] = TW_WEIGHT[third!]!;
      prim.push(`    ${name}: ${v(tw, fb)};`);
    } else if (head === "leading" && TW_LEADING[second!]) {
      const [tw, fb] = TW_LEADING[second!]!;
      prim.push(`    ${name}: ${v(tw, fb)};`);
    } else if (head === "tracking" && TW_TRACKING[second!]) {
      const [tw, fb] = TW_TRACKING[second!]!;
      prim.push(`    ${name}: ${v(tw, fb)};`);
    }
  }

  const resolved = resolveTokens(sources, DEFAULT_BRAND, "light");
  const ramp = (kind: "brand" | "accent" | "neutral", family: string) => {
    const steps = flatten(sources.brands[DEFAULT_BRAND]!.ramps[kind]).map((t) => t.path);
    return steps.map((step) => {
      const name = `    --mi-${kind}-${step}`;
      const fallback = resolved.get(`${kind}.${step}`)?.value;
      if (TW_STEPS.includes(step)) return `${name}: var(--color-${family}-${step}${fallback ? `, ${fallback}` : ""});`;
      // Steps Tailwind does not have (25, 850) are mixed from their neighbours.
      if (step === "25") return `${name}: color-mix(in oklab, var(--color-${family}-50), white 50%);`;
      const n = Number(step);
      const lower = [...TW_STEPS].reverse().find((s) => Number(s) < n) ?? "50";
      const upper = TW_STEPS.find((s) => Number(s) > n) ?? "950";
      return `${name}: color-mix(in oklab, var(--color-${family}-${lower}), var(--color-${family}-${upper}));`;
    });
  };

  const fonts = [
    "    --mi-font-body: var(--font-sans, ui-sans-serif, system-ui, sans-serif);",
    headingFromSans ? "    --mi-font-heading: var(--font-sans, ui-sans-serif, system-ui, sans-serif);" : null,
    "    --mi-font-mono: var(--font-mono, ui-monospace, monospace);",
  ].filter(Boolean);

  return [
    "/* Mitena UI · Tailwind CSS v4 base bridge. Generated by @mitena-ui/tokens; do not edit by hand.",
    `   Your Tailwind theme drives Mitena UI: spacing, radii, type scale, weights, fonts and the`,
    `   ${brand} / ${accent} / ${neutral} color families. Import it after @mitena-ui/styles/tailwind.css. */`,
    LAYER_ORDER.replace(/mitena\./g, "components.mitena."),
    "@layer components.mitena.overrides {",
    `  :root {\n${prim.join("\n")}\n  }`,
    `  :root, [data-mi-brand="${DEFAULT_BRAND}"] {\n${[...ramp("brand", brand), ...ramp("accent", accent), ...ramp("neutral", neutral), ...fonts].join("\n")}\n  }`,
    "}",
    "",
  ].join("\n");
}
