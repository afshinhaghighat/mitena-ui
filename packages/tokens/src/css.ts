import { cssVar, flatten, referenceOf } from "./flatten.ts";
import { generateRamp, RAMP_STEPS } from "./color.ts";
import type { FlatToken, TokenSources } from "./types.ts";

/**
 * Cascade layer order shared by every Mitena stylesheet. Repeating the same
 * statement in several files is harmless and keeps each file usable alone.
 */
export const LAYER_ORDER =
  "@layer mitena.reset, mitena.tokens, mitena.overrides, mitena.base, mitena.components, mitena.utilities;";

export const DEFAULT_BRAND = "mitena";

function cssValue(value: string | number): string {
  const ref = referenceOf(value);
  return ref ? `var(${cssVar(ref)})` : String(value);
}

function declarations(tokens: FlatToken[], indent = "    ", prefix = ""): string {
  return tokens
    .map((t) => `${indent}${cssVar(prefix ? `${prefix}.${t.path}` : t.path)}: ${cssValue(t.value)};`)
    .join("\n");
}

function block(selectors: string[], body: string, indent = "  "): string {
  return `${indent}${selectors.join(",\n" + indent)} {\n${body}\n${indent}}`;
}

/** Selectors for elements that start a theme or brand scope. */
const LIGHT_SCOPE = [':root', '[data-mi-theme="light"]', '[data-mi-theme="auto"]', "[data-mi-brand]"];
const DARK_SCOPE = [
  '[data-mi-theme="dark"]',
  '[data-mi-theme="dark"] [data-mi-brand]:not([data-mi-theme])',
];
const AUTO_DARK_SCOPE = [
  ':root[data-mi-theme="auto"]',
  '[data-mi-theme="auto"]',
  '[data-mi-theme="auto"] [data-mi-brand]:not([data-mi-theme])',
];

/**
 * Builds `tokens.css`: primitives on :root, one block per brand (ramps and
 * shared roles), light/dark semantic roles that are re-declared on every scope
 * element so nested themes and brands resolve correctly, and component aliases.
 */
export function buildCss(sources: TokenSources): string {
  const parts: string[] = [];
  parts.push("/* Mitena tokens. Generated from @mitena-ui/tokens sources; do not edit by hand. */");
  parts.push(LAYER_ORDER);
  parts.push("@layer mitena.tokens {");

  parts.push(block([":root"], declarations(flatten(sources.primitives))));

  for (const [name, brand] of Object.entries(sources.brands)) {
    const selectors = name === DEFAULT_BRAND ? [":root", `[data-mi-brand="${name}"]`] : [`[data-mi-brand="${name}"]`];
    const body = [
      declarations(flatten(brand.ramps.brand), "    ", "brand"),
      declarations(flatten(brand.ramps.accent), "    ", "accent"),
      declarations(flatten(brand.ramps.neutral), "    ", "neutral"),
      declarations(flatten(brand.shared)),
    ].join("\n");
    parts.push(block(selectors, body));
  }

  const light = flatten(sources.themes.light);
  const dark = flatten(sources.themes.dark);
  parts.push(block(LIGHT_SCOPE, `    color-scheme: light;\n${declarations(light)}`));
  parts.push(block(DARK_SCOPE, `    color-scheme: dark;\n${declarations(dark)}`));
  parts.push(
    `  @media (prefers-color-scheme: dark) {\n${block(AUTO_DARK_SCOPE, `      color-scheme: dark;\n${declarations(dark, "      ")}`, "    ")}\n  }`,
  );

  parts.push(block([":root", "[data-mi-theme]", "[data-mi-brand]"], declarations(flatten(sources.components))));
  parts.push("}");
  return parts.join("\n\n") + "\n";
}

// --- Theme overrides -------------------------------------------------------

export const OVERRIDE_FORMAT_VERSION = "0.1";

/**
 * Versioned override exported by the theme editor. `shared` holds brand-wide
 * roles (radius, fonts), `light`/`dark` hold semantic colors per theme and
 * `components` holds component-specific aliases, kept apart on purpose so
 * consumers can tell a brand-wide change from a single-component change.
 */
export interface ThemeOverride {
  $schema?: string;
  mitena: typeof OVERRIDE_FORMAT_VERSION;
  name: string;
  description?: string;
  /** A hex seed (an 11-step ramp is generated) or explicit steps. */
  ramps?: Partial<Record<"brand" | "accent" | "neutral", string | Record<string, string>>>;
  shared?: Record<string, string>;
  light?: Record<string, string>;
  dark?: Record<string, string>;
  components?: Record<string, string>;
}

export interface OverrideCssOptions {
  /** Defaults to `[data-mi-brand="<name>"]`. Use `:root` to rebrand a whole page. */
  selector?: string;
}

function rampSteps(value: string | Record<string, string>): Record<string, string> {
  return typeof value === "string" ? generateRamp(value) : value;
}

function overrideDecls(entries: Record<string, string> | undefined, indent: string, prefix = ""): string[] {
  if (!entries) return [];
  return Object.entries(entries).map(([k, v]) => `${indent}${cssVar(prefix ? `${prefix}.${k}` : k)}: ${cssValue(v)};`);
}

export function overrideSelector(override: ThemeOverride, options: OverrideCssOptions = {}): string {
  return options.selector ?? `[data-mi-brand="${override.name}"]`;
}

/** Turns a {@link ThemeOverride} into CSS in the `mitena.overrides` layer. */
export function buildOverrideCss(override: ThemeOverride, options: OverrideCssOptions = {}): string {
  const sel = overrideSelector(override, options);
  const i = "    ";
  const out: string[] = [`/* Mitena theme override "${override.name}" (format ${override.mitena}). */`, LAYER_ORDER, "@layer mitena.overrides {"];

  const brandDecls: string[] = [];
  for (const kind of ["brand", "accent", "neutral"] as const) {
    const value = override.ramps?.[kind];
    if (value) brandDecls.push(...overrideDecls(rampSteps(value), i, kind));
  }
  brandDecls.push(...overrideDecls(override.shared, i));
  if (brandDecls.length) out.push(block([sel], brandDecls.join("\n")));

  const light = overrideDecls(override.light, i);
  if (light.length) {
    const s = sel === ":root" ? [':root:not([data-mi-theme="dark"])', '[data-mi-theme="light"]'] : [`${sel}:not([data-mi-theme="dark"])`, `${sel} [data-mi-theme="light"]`];
    out.push(block(s, light.join("\n")));
  }
  const dark = overrideDecls(override.dark, i);
  if (dark.length) {
    const s = sel === ":root"
      ? [':root[data-mi-theme="dark"]', '[data-mi-theme="dark"]']
      : [`${sel}[data-mi-theme="dark"]`, `[data-mi-theme="dark"] ${sel}:not([data-mi-theme])`, `${sel} [data-mi-theme="dark"]`];
    out.push(block(s, dark.join("\n")));
  }
  const components = overrideDecls(override.components, i);
  if (components.length) {
    const s = sel === ":root" ? [":root", "[data-mi-theme]", "[data-mi-brand]"] : [sel, `${sel} [data-mi-theme]`];
    out.push(block(s, components.join("\n")));
  }
  out.push("}");
  return out.join("\n\n") + "\n";
}

/** Expands ramp seeds so an override can be stored with explicit values. */
export function expandOverride(override: ThemeOverride): ThemeOverride {
  const ramps: ThemeOverride["ramps"] = {};
  for (const [kind, value] of Object.entries(override.ramps ?? {})) {
    if (value) ramps[kind as "brand"] = rampSteps(value);
  }
  return { ...override, ramps };
}

export { RAMP_STEPS };
