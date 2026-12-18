import { contrastRatio, isHexColor } from "./color.ts";
import { flatten, referenceOf } from "./flatten.ts";
import { resolveTokens, TokenResolutionError } from "./resolve.ts";
import type { ThemeName, TokenSources, TokenType } from "./types.ts";

export type DiagnosticLevel = "error" | "warning";

export interface TokenDiagnostic {
  level: DiagnosticLevel;
  code: string;
  message: string;
  path?: string;
  brand?: string;
  theme?: ThemeName;
}

export interface ContrastPair {
  foreground: string;
  background: string;
  /** Minimum WCAG 2.2 ratio: 4.5 for body text, 3 for UI boundaries and focus. */
  min: number;
  label: string;
}

/** Pairs that Mitena components actually render together. */
export const CONTRAST_PAIRS: ContrastPair[] = [
  { foreground: "text", background: "surface", min: 4.5, label: "Body text on page" },
  { foreground: "text", background: "surface-raised", min: 4.5, label: "Body text on cards" },
  { foreground: "text-muted", background: "surface", min: 4.5, label: "Muted text on page" },
  { foreground: "text-muted", background: "surface-raised", min: 4.5, label: "Muted text on cards" },
  { foreground: "action-text", background: "action", min: 4.5, label: "Primary button label" },
  { foreground: "action-subtle-text", background: "action-subtle", min: 4.5, label: "Secondary button label" },
  { foreground: "danger-text", background: "danger", min: 4.5, label: "Danger button label" },
  { foreground: "danger-subtle-text", background: "danger-subtle", min: 4.5, label: "Danger callout text" },
  { foreground: "success-subtle-text", background: "success-subtle", min: 4.5, label: "Success badge text" },
  { foreground: "warning-subtle-text", background: "warning-subtle", min: 4.5, label: "Warning badge text" },
  { foreground: "info-subtle-text", background: "info-subtle", min: 4.5, label: "Info badge text" },
  { foreground: "accent-text", background: "accent-subtle", min: 4.5, label: "Accent badge text" },
  { foreground: "link", background: "surface", min: 4.5, label: "Links" },
  { foreground: "focus-ring", background: "surface", min: 3, label: "Focus ring (non-text)" },
  { foreground: "border-strong", background: "surface-raised", min: 3, label: "Form control boundary (non-text)" },
];

const DIMENSION = /^(-?\d*\.?\d+(px|rem|em|%|vw|vh|dvh)|0)$/;
const FUNCTION = /^(min|max|clamp|calc)\(.+\)$/;
/** Non-hex colors allowed outside the contrast-tested semantic roles. */
const CSS_COLOR = /^(transparent|currentColor|(color-mix|rgba?|hsla?|oklch|oklab|color)\(.+\))$/;
const DURATION = /^\d*\.?\d+(ms|s)$/;

function typeError(type: TokenType | undefined, value: string | number): string | null {
  if (referenceOf(value)) return null;
  // Expressions with embedded references, e.g. calc({menu.radius} - 2px), are
  // checked once resolved; here only the shape is checked.
  const v = String(value).trim().replace(/\{[^{}\s]+\}/g, "0px");
  switch (type) {
    case "color":
      return isHexColor(v) || CSS_COLOR.test(v) ? null : `expected a hex color, got "${v}"`;
    case "dimension":
      return DIMENSION.test(v) || FUNCTION.test(v) ? null : `expected a dimension such as 8px or 1rem, got "${v}"`;
    case "fontWeight":
      return Number(v) >= 100 && Number(v) <= 900 ? null : `expected a font weight from 100 to 900, got "${v}"`;
    case "duration":
      return DURATION.test(v) ? null : `expected a duration such as 120ms, got "${v}"`;
    case "fontFamily":
      return v.length > 0 ? null : "font family is empty";
    case "number":
      return Number.isFinite(Number(v)) ? null : `expected a number, got "${v}"`;
    case "shadow":
      return v === "none" || /\d/.test(v) ? null : `expected a CSS box-shadow such as 0 1px 2px {shadow-color}, got "${v}"`;
    default:
      return null;
  }
}

/** Checks rendered pairs against a resolved `{ role: value }` map. */
export function checkContrast(resolved: Record<string, string | number>, pairs = CONTRAST_PAIRS) {
  return pairs.map((pair) => {
    const fg = String(resolved[pair.foreground] ?? "");
    const bg = String(resolved[pair.background] ?? "");
    const ratio = contrastRatio(fg, bg);
    return { ...pair, fg, bg, ratio, pass: Number.isFinite(ratio) && ratio >= pair.min };
  });
}

/**
 * Validates token sources: types, references, cycles, matching keys across
 * themes and brands, and WCAG contrast on the tested pairs for every
 * brand × theme combination.
 */
export function validateTokens(sources: TokenSources): TokenDiagnostic[] {
  const diagnostics: TokenDiagnostic[] = [];
  const push = (d: TokenDiagnostic) => diagnostics.push(d);

  const layers = {
    primitives: flatten(sources.primitives),
    system: flatten(sources.system),
    components: flatten(sources.components),
    light: flatten(sources.themes.light),
    dark: flatten(sources.themes.dark),
  };
  for (const [layer, tokens] of Object.entries(layers)) {
    for (const t of tokens) {
      const problem = typeError(t.type, t.value);
      if (problem) push({ level: "error", code: "MIT001", path: `${layer}:${t.path}`, message: `Invalid ${t.type} value: ${problem}.` });
    }
  }

  const lightKeys = new Set(layers.light.map((t) => t.path));
  const darkKeys = new Set(layers.dark.map((t) => t.path));
  for (const k of lightKeys) if (!darkKeys.has(k)) push({ level: "error", code: "MIT002", path: k, theme: "dark", message: `Semantic role "${k}" is defined in light but missing in dark.` });
  for (const k of darkKeys) if (!lightKeys.has(k)) push({ level: "error", code: "MIT002", path: k, theme: "light", message: `Semantic role "${k}" is defined in dark but missing in light.` });

  const brandNames = Object.keys(sources.brands);
  const shape = (name: string) => {
    const b = sources.brands[name]!;
    return [
      ...flatten(b.ramps.brand).map((t) => `brand.${t.path}`),
      ...flatten(b.ramps.accent).map((t) => `accent.${t.path}`),
      ...flatten(b.ramps.neutral).map((t) => `neutral.${t.path}`),
      ...flatten(b.shared).map((t) => t.path),
    ];
  };
  const reference = new Set(shape(brandNames[0]!));
  for (const name of brandNames.slice(1)) {
    const keys = new Set(shape(name));
    for (const k of reference) if (!keys.has(k)) push({ level: "error", code: "MIT003", brand: name, path: k, message: `Brand "${name}" is missing "${k}", which "${brandNames[0]}" defines.` });
  }

  for (const brand of brandNames) {
    for (const theme of ["light", "dark"] as const) {
      let resolved;
      try {
        resolved = resolveTokens(sources, brand, theme);
      } catch (error) {
        if (error instanceof TokenResolutionError) {
          push({ level: "error", code: "MIT004", brand, theme, path: error.path, message: error.message });
          continue;
        }
        throw error;
      }
      const flat: Record<string, string | number> = {};
      for (const [path, t] of resolved) flat[path] = t.value;
      for (const result of checkContrast(flat)) {
        if (!result.pass) {
          push({
            level: "error",
            code: "MIT005",
            brand,
            theme,
            path: `${result.foreground} on ${result.background}`,
            message: `${result.label}: contrast ${result.ratio}:1 is below ${result.min}:1 (${result.fg} on ${result.bg}).`,
          });
        }
      }
    }
  }
  return diagnostics;
}

export function formatDiagnostic(d: TokenDiagnostic): string {
  const where = [d.brand && `brand=${d.brand}`, d.theme && `theme=${d.theme}`, d.path && `at ${d.path}`].filter(Boolean).join(" ");
  return `${d.level.toUpperCase()} ${d.code} ${d.message}${where ? ` (${where})` : ""}`;
}
