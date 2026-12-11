/**
 * Design-tool interchange: import tokens from Figma (native variables export),
 * Tokens Studio or any W3C Design Tokens (DTCG) file into a Mitena theme
 * override, and export Mitena's own tiers back out in those formats.
 */
import { contrastRatio, isHexColor, parseHex, toHex } from "./color.ts";
import { cssVar, flatten, referenceOf, referencesIn } from "./flatten.ts";
import { OVERRIDE_FORMAT_VERSION, type ThemeOverride } from "./css.ts";
import { layeredTokens, resolveTokens, type Layer } from "./resolve.ts";
import type { ThemeName, TokenGroup, TokenSources, TokenType } from "./types.ts";

export type TokenFileFormat = "dtcg" | "tokens-studio";

export interface ImportOptions {
  /** Theme name for the override; becomes the `data-mi-brand` value. Default `imported`. */
  name?: string;
  /** Force a format instead of detecting it. */
  format?: TokenFileFormat | "auto";
  /** Color theme for semantic colors that come without a mode. Default `light`. */
  mode?: ThemeName;
  /** Brand whose token names are used for matching. Default `mitena`. */
  brand?: string;
}

export interface ImportedToken {
  /** Path in the source file, e.g. `components/button/padding-x-md`. */
  source: string;
  /** Matching Mitena token, e.g. `button.padding-x-md`. */
  target: string;
  /** CSS custom property, e.g. `--mi-button-padding-x-md`. */
  variable: string;
  layer: Layer;
  /** Override section the value went to. */
  section: "primitives" | "ramps" | "shared" | "light" | "dark" | "system" | "components";
  value: string;
}

export interface ImportReport {
  format: TokenFileFormat;
  mapped: ImportedToken[];
  /** Tokens that match no Mitena token, with the closest names as suggestions. */
  unmapped: { source: string; value: string; suggestions: string[] }[];
  warnings: string[];
}

export interface ImportResult {
  override: ThemeOverride;
  report: ImportReport;
}

/** A file to import. Pass an array of these to merge several files (one per Figma mode). */
export interface TokenFile {
  /** File name; used to detect the mode (for example `Dark.tokens.json`). */
  name?: string;
  /** Explicit mode for this file. */
  mode?: ThemeName;
  data: unknown;
}

// --- Detecting formats ------------------------------------------------------

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

function hasLeaf(node: unknown, key: "$value" | "value", depth = 0): boolean {
  if (!isObject(node) || depth > 12) return false;
  if (key in node) return true;
  return Object.entries(node).some(([k, v]) => !k.startsWith("$") && hasLeaf(v, key, depth + 1));
}

/** Detects W3C DTCG (`$value`) or Tokens Studio (`value`, `$themes`, `$metadata`). */
export function detectFormat(data: unknown): TokenFileFormat {
  if (isObject(data) && ("$themes" in data || "$metadata" in data)) return "tokens-studio";
  if (hasLeaf(data, "$value")) return "dtcg";
  return hasLeaf(data, "value") ? "tokens-studio" : "dtcg";
}

const MODE_GROUP = /^(theme[/-]|mode[/-])?(light|dark)([ -]mode)?$/i;

function modeFromName(name: string | undefined): ThemeName | undefined {
  if (!name) return undefined;
  if (/(^|[^a-z])dark([^a-z]|$)/i.test(name) || /night/i.test(name)) return "dark";
  if (/(^|[^a-z])light([^a-z]|$)/i.test(name) || /day/i.test(name)) return "light";
  return undefined;
}

// --- Reading values ---------------------------------------------------------

interface RawToken {
  path: string[];
  value: unknown;
  type?: string;
  mode?: ThemeName;
}

/** Walks a token tree in either format, inheriting `$type`/`type` from groups. */
function walk(node: Json, format: TokenFileFormat, path: string[], inherited: string | undefined, mode: ThemeName | undefined, out: RawToken[]) {
  const valueKey = format === "dtcg" ? "$value" : "value";
  const typeKey = format === "dtcg" ? "$type" : "type";
  const groupType = (node[typeKey] as string | undefined) ?? (node.$type as string | undefined) ?? inherited;
  if (valueKey in node || "$value" in node) {
    const value = valueKey in node ? node[valueKey] : node.$value;
    // Tokens Studio's group "type" collides with a token named "type"; a leaf always has a value.
    out.push({ path, value, type: (node[typeKey] as string | undefined) ?? (node.$type as string | undefined) ?? inherited, mode });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || !isObject(child)) continue;
    // A group named after a mode ("light", "Dark", "theme/dark") sets the mode of its tokens.
    const groupMode = MODE_GROUP.test(key) ? modeFromName(key) : undefined;
    walk(child, format, [...path, key], groupType, mode ?? groupMode, out);
  }
}

const num = (v: unknown) => (typeof v === "number" ? v : Number(v));
const round = (n: number) => Math.round(n * 10000) / 10000;

/** DTCG 2025.10 dimension object `{ value, unit }` or a bare number (px). */
function dimension(value: unknown): string | null {
  if (typeof value === "number") return `${round(value)}px`;
  if (typeof value === "string") return /^-?\d*\.?\d+$/.test(value.trim()) ? `${value.trim()}px` : value.trim();
  if (isObject(value) && "value" in value) return `${round(num(value.value))}${(value.unit as string | undefined) ?? "px"}`;
  return null;
}

/** DTCG 2025.10 color object, a CSS color string, or an 8-digit hex. */
function color(value: unknown): string | null {
  if (typeof value === "string") {
    const v = value.trim();
    if (isHexColor(v)) {
      const rgb = parseHex(v)!;
      return rgb.a < 1 ? `rgb(${rgb.r} ${rgb.g} ${rgb.b} / ${round(rgb.a)})` : toHex(rgb);
    }
    return v;
  }
  if (!isObject(value)) return null;
  const alpha = value.alpha === undefined ? 1 : num(value.alpha);
  if (typeof value.hex === "string" && (value.colorSpace === undefined || value.colorSpace === "srgb")) {
    const hex = toHex(parseHex(value.hex)!);
    if (alpha >= 1) return hex;
    const rgb = parseHex(hex)!;
    return `rgb(${rgb.r} ${rgb.g} ${rgb.b} / ${round(alpha)})`;
  }
  const comps = Array.isArray(value.components) ? value.components.map(num) : null;
  if (!comps) return null;
  const space = (value.colorSpace as string | undefined) ?? "srgb";
  if (space === "srgb") {
    const hex = toHex({ r: comps[0]! * 255, g: comps[1]! * 255, b: comps[2]! * 255, a: 1 });
    if (alpha >= 1) return hex;
    const rgb = parseHex(hex)!;
    return `rgb(${rgb.r} ${rgb.g} ${rgb.b} / ${round(alpha)})`;
  }
  const a = alpha < 1 ? ` / ${round(alpha)}` : "";
  if (space === "oklch") return `oklch(${round(comps[0]!)} ${round(comps[1]!)} ${round(comps[2]!)}${a})`;
  if (space === "hsl") return `hsl(${round(comps[0]!)} ${round(comps[1]!)}% ${round(comps[2]!)}%${a})`;
  return `color(${space} ${comps.map(round).join(" ")}${a})`;
}

function shadowLayer(layer: unknown): string | null {
  if (typeof layer === "string") return layer;
  if (!isObject(layer)) return null;
  const x = dimension(layer.offsetX ?? layer.x ?? 0);
  const y = dimension(layer.offsetY ?? layer.y ?? 0);
  const blur = dimension(layer.blur ?? 0);
  const spread = dimension(layer.spread ?? 0);
  const c = typeof layer.color === "string" && referenceOf(layer.color) ? layer.color : color(layer.color ?? "#000000");
  const inset = layer.inset === true || layer.type === "innerShadow" ? "inset " : "";
  return `${inset}${x} ${y} ${blur} ${spread} ${c}`;
}

const WEIGHTS: Record<string, number> = { thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400, book: 400, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900 };

/** Converts one imported value into a CSS-ready string, keeping `{references}`. */
function toCss(value: unknown, type: string | undefined): string | null {
  if (typeof value === "string" && referenceOf(value)) return value.trim();
  const t = (type ?? "").toLowerCase();
  if (typeof value === "string" && referencesIn(value).length) {
    // Tokens Studio math such as "{space.2} * 2" becomes calc().
    return /[*/+]|\s-\s/.test(value) && !/^calc\(/.test(value) ? `calc(${value})` : value;
  }
  switch (t) {
    case "color":
      return color(value);
    case "dimension":
    case "spacing":
    case "sizing":
    case "borderradius":
    case "borderwidth":
    case "fontsizes":
    case "fontsize":
    case "letterspacing":
    case "paragraphspacing":
      return dimension(value);
    case "fontweight":
    case "fontweights": {
      if (typeof value === "number") return String(value);
      const key = String(value).toLowerCase().replace(/[\s_-]/g, "");
      return WEIGHTS[key] ? String(WEIGHTS[key]) : String(value);
    }
    case "fontfamily":
    case "fontfamilies":
      return Array.isArray(value) ? value.map((f) => (/\s/.test(String(f)) && !/^["']/.test(String(f)) ? `"${f}"` : String(f))).join(", ") : String(value);
    case "duration":
      return isObject(value) ? `${num(value.value)}${(value.unit as string | undefined) ?? "ms"}` : typeof value === "number" ? `${value}ms` : String(value);
    case "cubicbezier":
      return Array.isArray(value) ? `cubic-bezier(${value.join(", ")})` : String(value);
    case "shadow":
    case "boxshadow": {
      const layers = (Array.isArray(value) ? value : [value]).map(shadowLayer);
      return layers.every(Boolean) ? layers.join(", ") : null;
    }
    case "number":
    case "lineheights":
    case "lineheight":
    case "opacity":
      return typeof value === "number" ? String(round(value)) : String(value);
    default:
      if (typeof value === "string" || typeof value === "number") return String(value);
      if (isObject(value) && "hex" in value) return color(value);
      if (isObject(value) && "unit" in value) return dimension(value);
      return null;
  }
}

// --- Matching names ---------------------------------------------------------

/** Leading group names that design files commonly use for tiers. They are ignored when matching. */
const TIER_PREFIXES = new Set(["mitena", "mitena-ui", "mi", "ms", "tokens", "token", "primitives", "primitive", "core", "global", "globals", "base", "foundation", "foundations", "semantic", "semantics", "system", "alias", "aliases", "component", "components", "brand-roles", "shared", "theme", "themes", "light", "dark", "mode", "modes", "value", "default"]);

const kebab = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/[\s_/]+/g, "-")
    .toLowerCase();

/** Canonical form for matching: lowercase, kebab-case, all separators as dashes. */
export function canonicalTokenName(path: string | string[]): string {
  const parts = (Array.isArray(path) ? path : path.split(/[./]/)).flatMap((p) => p.split(/[./]/)).map(kebab).filter(Boolean);
  return parts.join("-").replace(/^-+|-+$/g, "").replace(/--+/g, "-");
}

function candidates(path: string[]): string[] {
  const parts = path.flatMap((p) => p.split(/[./]/)).map(kebab).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    out.push(parts.slice(i).join("-"));
    if (!TIER_PREFIXES.has(parts[i]!) && !/^(mitena|mi)-/.test(parts[i]!)) break;
  }
  // "mi-button-radius" style names exported from CSS variables.
  return out.flatMap((c) => [c, c.replace(/^(mitena-ui|mitena|mi)-/, "")]);
}

interface Target {
  path: string;
  layer: Layer;
  type: TokenType | undefined;
}

function targetIndex(sources: TokenSources, brand: string): Map<string, Target> {
  const index = new Map<string, Target>();
  for (const t of layeredTokens(sources, brand, "light")) {
    const key = canonicalTokenName(t.path);
    if (!index.has(key)) index.set(key, { path: t.path, layer: t.layer, type: t.type });
  }
  return index;
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

const SECTION: Record<Layer, ImportedToken["section"]> = {
  primitive: "primitives",
  ramp: "ramps",
  shared: "shared",
  semantic: "light",
  system: "system",
  component: "components",
};

// --- Import -----------------------------------------------------------------

/**
 * Turns Figma variables (DTCG export), Tokens Studio JSON or any DTCG file
 * into a Mitena theme override. Token names are matched to Mitena tokens
 * whatever their tier, separator or case: `components/button/padding-x-md`,
 * `button.paddingXMd` and `--mi-button-padding-x-md` all land on
 * `button.padding-x-md`. References to tokens that also match keep pointing
 * at the Mitena token, so the cascade stays live; other references are
 * resolved to their value.
 */
export function importTokens(input: unknown | TokenFile | TokenFile[], sources: TokenSources, options: ImportOptions = {}): ImportResult {
  const brand = options.brand ?? "mitena";
  const files: TokenFile[] = Array.isArray(input)
    ? (input as TokenFile[])
    : isObject(input) && "data" in input && Object.keys(input).every((k) => ["data", "name", "mode"].includes(k))
      ? [input as unknown as TokenFile]
      : [{ data: input }];
  const warnings: string[] = [];
  let format: TokenFileFormat = "dtcg";
  const raw: RawToken[] = [];

  for (const file of files) {
    if (!isObject(file.data)) {
      warnings.push(`${file.name ?? "Input"} is not a JSON object.`);
      continue;
    }
    const data = file.data;
    format = options.format && options.format !== "auto" ? options.format : detectFormat(data);
    const fileMode = file.mode ?? modeFromName(file.name) ?? modeFromName(String((data.$extensions as Json | undefined)?.["com.figma.modeName"] ?? ""));
    if (format === "tokens-studio") {
      // Multi-set file: each top-level set may be a mode ("light", "theme/dark").
      const sets = Object.entries(data).filter(([k, v]) => !k.startsWith("$") && isObject(v));
      const looksLikeSets = sets.length > 0 && sets.every(([, v]) => !("value" in (v as Json)));
      const order = (data.$metadata as Json | undefined)?.tokenSetOrder as string[] | undefined;
      const sorted = order ? [...sets].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)) : sets;
      if (looksLikeSets && sets.some(([k]) => modeFromName(k) || /\//.test(k) || TIER_PREFIXES.has(kebab(k)))) {
        for (const [setName, set] of sorted) walk(set as Json, format, [], undefined, fileMode ?? modeFromName(setName), raw);
        continue;
      }
    }
    walk(data, format, [], undefined, fileMode, raw);
  }

  // Index imported tokens by every name a reference could use.
  const byRef = new Map<string, RawToken>();
  for (const t of raw) {
    byRef.set(t.path.join("."), t);
    byRef.set(canonicalTokenName(t.path), t);
  }

  const index = targetIndex(sources, brand);
  const match = (path: string[]): Target | undefined => {
    for (const c of candidates(path)) {
      const hit = index.get(c);
      if (hit) return hit;
    }
    return undefined;
  };

  // Rewrites references: to a Mitena path when the referenced token maps, else to its value.
  const rewrite = (value: string, seen: string[] = []): string =>
    value.replace(/\{([^{}]+)\}/g, (whole, ref: string) => {
      const target = index.get(canonicalTokenName(ref)) ?? (byRef.get(ref) ? match(byRef.get(ref)!.path) : undefined);
      if (target) return `{${target.path}}`;
      const source = byRef.get(ref) ?? byRef.get(canonicalTokenName(ref));
      if (!source || seen.includes(ref)) {
        warnings.push(`Reference ${whole} points at a token that is not in the file.`);
        return whole;
      }
      const css = toCss(source.value, source.type);
      return css === null ? whole : rewrite(css, [...seen, ref]);
    });

  const override: ThemeOverride = { mitena: OVERRIDE_FORMAT_VERSION, name: options.name ?? "imported", description: "Imported from design tokens." };
  const mapped: ImportedToken[] = [];
  const unmapped: ImportReport["unmapped"] = [];
  const allTargets = [...index.values()];

  for (const t of raw) {
    const source = t.path.join("/");
    const css0 = toCss(t.value, t.type);
    if (css0 === null) {
      warnings.push(`${source}: ${t.type ?? "this"} value has no CSS equivalent and was skipped.`);
      continue;
    }
    const target = match(t.path);
    if (!target) {
      const name = canonicalTokenName(t.path);
      const suggestions = allTargets
        .map((x) => ({ x, d: distance(name, canonicalTokenName(x.path)) }))
        .filter(({ d }) => d <= Math.max(2, Math.floor(name.length / 5)))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map(({ x }) => x.path);
      unmapped.push({ source, value: css0, suggestions });
      continue;
    }
    let value = rewrite(css0);
    // Figma exports FLOAT variables as unitless numbers: they are pixels.
    if (target.type === "dimension" && /^-?\d*\.?\d+$/.test(value)) value = value === "0" ? "0px" : `${value}px`;
    if (target.type === "color" && /^-?\d*\.?\d+(px|rem)?$/.test(value)) {
      warnings.push(`${source}: expected a color for ${target.path}, got "${value}"; skipped.`);
      continue;
    }
    let section = SECTION[target.layer];
    if (target.layer === "semantic") {
      if (!t.mode && !options.mode) warnings.push(`${source} has no mode; applied to ${options.mode ?? "light"}.`);
      section = t.mode ?? options.mode ?? "light";
    }
    if (target.layer === "ramp") {
      const [kind, step] = target.path.split(".") as ["brand" | "accent" | "neutral", string];
      override.ramps ??= {};
      const ramp = (override.ramps[kind] ??= {}) as Record<string, string>;
      ramp[step] = value;
    } else {
      const bucket = ((override as unknown as Record<string, Record<string, string> | undefined>)[section] ??= {});
      bucket[target.path] = value;
    }
    mapped.push({ source, target: target.path, variable: cssVar(target.path), layer: target.layer, section, value });
  }

  // Ramps need every step to be useful; fill gaps from the brand's current ramp.
  for (const [kind, steps] of Object.entries(override.ramps ?? {})) {
    if (typeof steps !== "object") continue;
    const current = resolveTokens(sources, brand, "light");
    for (const t of flatten(sources.brands[brand]!.ramps[kind as "brand"])) {
      if (!(t.path in steps)) (steps as Record<string, string>)[t.path] = String(current.get(`${kind}.${t.path}`)?.value);
    }
  }

  // Warn about contrast for imported semantic colors that resolve to hex.
  for (const theme of ["light", "dark"] as const) {
    const roles = override[theme];
    if (!roles) continue;
    const base = resolveTokens(sources, brand, theme);
    const get = (k: string) => {
      const v = roles[k] ?? String(base.get(k)?.value ?? "");
      const ref = referenceOf(v);
      return ref ? String(base.get(ref)?.value ?? "") : v;
    };
    for (const [fg, bg, min] of [["text", "surface", 4.5], ["action-text", "action", 4.5], ["text-muted", "surface", 4.5]] as const) {
      if (!(fg in roles) && !(bg in roles)) continue;
      const ratio = contrastRatio(get(fg), get(bg));
      if (Number.isFinite(ratio) && ratio < min) warnings.push(`${theme}: ${fg} on ${bg} is ${ratio}:1, below ${min}:1.`);
    }
  }

  return { override, report: { format, mapped, unmapped, warnings: [...new Set(warnings)] } };
}

// --- Export -----------------------------------------------------------------

export interface ExportOptions {
  format?: TokenFileFormat;
  brand?: string;
  /** DTCG only: which color theme the semantic roles take. Default `light`. */
  theme?: ThemeName;
}

const DIM = /^(-?\d*\.?\d+)(px|rem)$/;

function dtcgValue(value: string | number, type: TokenType | undefined): { $value: unknown; $type?: string } | null {
  if (typeof value === "string" && referenceOf(value)) return { $value: value, ...(type ? { $type: type } : {}) };
  const v = String(value);
  if (type === "color") {
    const rgb = parseHex(v);
    if (!rgb) return { $value: v };
    const c = (n: number) => round(n / 255);
    return { $type: "color", $value: { colorSpace: "srgb", components: [c(rgb.r), c(rgb.g), c(rgb.b)], ...(rgb.a < 1 ? { alpha: rgb.a } : {}), hex: toHex(rgb) } };
  }
  if (type === "dimension") {
    const m = DIM.exec(v);
    return m ? { $type: "dimension", $value: { value: Number(m[1]), unit: m[2] } } : { $value: v };
  }
  if (type === "fontWeight" || type === "number") return { $type: type, $value: Number(v) };
  if (type === "duration") {
    const m = /^(\d*\.?\d+)(ms|s)$/.exec(v);
    return m ? { $type: "duration", $value: { value: Number(m[1]), unit: m[2] } } : { $value: v };
  }
  if (type === "fontFamily") return { $type: "fontFamily", $value: v.split(",").map((f) => f.trim().replace(/^["']|["']$/g, "")) };
  if (type === "cubicBezier") {
    const m = /cubic-bezier\(([^)]+)\)/.exec(v);
    return m ? { $type: "cubicBezier", $value: m[1]!.split(",").map(Number) } : { $value: v };
  }
  if (type === "shadow") {
    if (v === "none") return { $value: v };
    const layers = v.split(/,(?![^(]*\))/).map((layer) => {
      const parts = layer.trim().split(/\s+(?![^(]*\))/);
      const inset = parts[0] === "inset";
      const rest = inset ? parts.slice(1) : parts;
      const colorPart = rest.find((p) => !DIM.test(p) && p !== "0") ?? "#000000";
      const dims = rest.filter((p) => p !== colorPart).map((p) => (p === "0" ? "0px" : p));
      const d = (i: number) => {
        const m = DIM.exec(dims[i] ?? "0px");
        return { value: m ? Number(m[1]) : 0, unit: m ? m[2] : "px" };
      };
      return { color: colorPart, offsetX: d(0), offsetY: d(1), blur: d(2), spread: d(3), ...(inset ? { inset: true } : {}) };
    });
    return { $type: "shadow", $value: layers.length === 1 ? layers[0] : layers };
  }
  return { $value: value };
}

function setPath(tree: Json, path: string, leaf: Json) {
  const parts = path.split(".");
  let node = tree;
  for (const p of parts.slice(0, -1)) node = (node[p] ??= {}) as Json;
  node[parts[parts.length - 1]!] = leaf;
}

/** Tokens Studio type names for Mitena types. */
function studioType(type: TokenType | undefined, path: string): string {
  if (type === "dimension") {
    if (/radius/.test(path)) return "borderRadius";
    if (/border-width|accent-width|ring-width/.test(path)) return "borderWidth";
    if (/font-size|font\.size/.test(path)) return "fontSizes";
    if (/letter-spacing|tracking/.test(path)) return "letterSpacing";
    if (/height|width|size/.test(path)) return "sizing";
    return "spacing";
  }
  if (type === "fontWeight") return "fontWeights";
  if (type === "fontFamily") return "fontFamilies";
  if (type === "shadow") return "boxShadow";
  if (type === "number") return /line-height|leading/.test(path) ? "lineHeights" : "number";
  return type ?? "other";
}

function studioValue(value: string | number, type: TokenType | undefined): unknown {
  if (type !== "shadow" || typeof value !== "string" || referenceOf(value) || value === "none") return value;
  const dtcg = dtcgValue(value, "shadow")!.$value;
  const layers = (Array.isArray(dtcg) ? dtcg : [dtcg]) as Json[];
  const px = (d: unknown) => `${(d as Json).value}${(d as Json).unit === "px" ? "" : (d as Json).unit}`;
  const out = layers.map((l) => ({ x: px(l.offsetX), y: px(l.offsetY), blur: px(l.blur), spread: px(l.spread), color: l.color, type: l.inset ? "innerShadow" : "dropShadow" }));
  return out.length === 1 ? out[0] : out;
}

/**
 * Exports Mitena's tokens for design tools.
 *
 * - `dtcg`: one self-contained W3C DTCG 2025.10 file per color theme, with every
 *   tier merged at the root so references resolve inside the file. Import it
 *   with Figma's native variable import (one file per mode) or any DTCG tool.
 * - `tokens-studio`: one multi-set Tokens Studio file (sets for primitives,
 *   brand, light, dark, system and components, plus Light and Dark themes).
 */
export function exportTokens(sources: TokenSources, options: ExportOptions = {}): Json {
  const { format = "dtcg", brand = "mitena", theme = "light" } = options;
  const brandSource = sources.brands[brand];
  if (!brandSource) throw new Error(`Unknown brand "${brand}".`);
  const tiers: [string, TokenGroup, string][] = [
    ["primitives", sources.primitives, ""],
    [`brand/${brand}`, { brand: brandSource.ramps.brand, accent: brandSource.ramps.accent, neutral: brandSource.ramps.neutral, $type: "color" } as TokenGroup, ""],
    [`brand/${brand}`, brandSource.shared, ""],
    ["theme/light", sources.themes.light, ""],
    ["theme/dark", sources.themes.dark, ""],
    ["system", sources.system, ""],
    ["components", sources.components, ""],
  ];

  if (format === "dtcg") {
    const tree: Json = {
      $description: `Mitena UI tokens · brand ${brand} · ${theme} theme. Primitives, semantic roles, system roles and component tokens in one file; references resolve inside it.`,
      $extensions: { "dev.mitena": { brand, theme, tiers: ["primitives", "brand", "semantic", "system", "components"] } },
    };
    for (const [set, group] of tiers) {
      if (set.startsWith("theme/") && set !== `theme/${theme}`) continue;
      for (const t of flatten(group)) {
        const leaf = dtcgValue(t.value, t.type);
        if (!leaf) continue;
        const tier = set.split("/")[0];
        setPath(tree, t.path, { ...leaf, ...(t.description ? { $description: t.description } : {}), $extensions: { "dev.mitena": { tier, variable: cssVar(t.path) } } });
      }
    }
    return tree;
  }

  const out: Json = {};
  for (const [set, group] of tiers) {
    const target = (out[set] ??= {}) as Json;
    for (const t of flatten(group)) {
      setPath(target, t.path, { value: studioValue(t.value, t.type), type: studioType(t.type, t.path), ...(t.description ? { description: t.description } : {}) });
    }
  }
  const sets = Object.keys(out);
  const themeSets = (mode: ThemeName) => Object.fromEntries(sets.map((s) => [s, s.startsWith("theme/") ? (s === `theme/${mode}` ? "enabled" : "disabled") : s === "primitives" ? "source" : "enabled"]));
  out.$themes = [
    { id: `${brand}-light`, name: "Light", group: "Mode", selectedTokenSets: themeSets("light") },
    { id: `${brand}-dark`, name: "Dark", group: "Mode", selectedTokenSets: themeSets("dark") },
  ];
  out.$metadata = { tokenSetOrder: sets };
  return out;
}
