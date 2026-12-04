import { flatten, referenceOf } from "./flatten.ts";
import type { FlatToken, ThemeName, TokenSources } from "./types.ts";

export type Layer = "primitive" | "ramp" | "shared" | "semantic" | "component";

export interface LayeredToken extends FlatToken {
  layer: Layer;
}

/**
 * Builds the lookup used for one brand + theme combination. Lookup order
 * mirrors the CSS cascade: semantic → shared → ramp → primitive → component.
 */
export function layeredTokens(sources: TokenSources, brand: string, theme: ThemeName): LayeredToken[] {
  const brandSource = sources.brands[brand];
  if (!brandSource) throw new Error(`Unknown brand "${brand}".`);
  const tag = (layer: Layer) => (t: FlatToken): LayeredToken => ({ ...t, layer });
  return [
    ...flatten(sources.themes[theme]).map(tag("semantic")),
    ...flatten(brandSource.shared).map(tag("shared")),
    ...flatten({ brand: brandSource.ramps.brand, accent: brandSource.ramps.accent, neutral: brandSource.ramps.neutral, $type: "color" }).map(tag("ramp")),
    ...flatten(sources.primitives).map(tag("primitive")),
    ...flatten(sources.components).map(tag("component")),
  ];
}

export class TokenResolutionError extends Error {
  readonly path: string;
  readonly chain: string[];
  constructor(message: string, path: string, chain: string[]) {
    super(message);
    this.name = "TokenResolutionError";
    this.path = path;
    this.chain = chain;
  }
}

/** Resolves every token for one brand + theme to a literal value. */
export function resolveTokens(sources: TokenSources, brand: string, theme: ThemeName): Map<string, LayeredToken> {
  const all = layeredTokens(sources, brand, theme);
  const index = new Map<string, LayeredToken>();
  for (const token of all) if (!index.has(token.path)) index.set(token.path, token);

  const resolved = new Map<string, LayeredToken>();
  const visit = (path: string, chain: string[]): string | number => {
    const done = resolved.get(path);
    if (done) return done.value;
    if (chain.includes(path)) {
      throw new TokenResolutionError(`Circular reference: ${[...chain, path].join(" → ")}`, path, chain);
    }
    const token = index.get(path);
    if (!token) {
      const from = chain[chain.length - 1] ?? path;
      throw new TokenResolutionError(`"${from}" references unknown token "{${path}}".`, from, chain);
    }
    const ref = referenceOf(token.value);
    const value = ref ? visit(ref, [...chain, path]) : token.value;
    resolved.set(path, { ...token, value });
    return value;
  };

  for (const path of index.keys()) visit(path, []);
  return resolved;
}

/** Plain `{ path: value }` object of resolved semantic + component tokens. */
export function resolvedTheme(sources: TokenSources, brand: string, theme: ThemeName): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [path, token] of resolveTokens(sources, brand, theme)) {
    if (token.layer === "semantic" || token.layer === "shared" || token.layer === "component") out[path] = token.value;
  }
  return out;
}
