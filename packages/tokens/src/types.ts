/** A design token in the W3C Design Tokens Community Group format. */
export interface TokenLeaf {
  $value: string | number;
  $type?: TokenType;
  $description?: string;
}

export type TokenType =
  | "color"
  | "dimension"
  | "fontFamily"
  | "fontWeight"
  | "duration"
  | "cubicBezier"
  | "number"
  | "shadow";

export interface TokenGroup {
  $type?: TokenType;
  $description?: string;
  [key: string]: TokenGroup | TokenLeaf | string | undefined;
}

export interface BrandSource {
  $description?: string;
  name: string;
  ramps: {
    brand: TokenGroup;
    accent: TokenGroup;
    neutral: TokenGroup;
  };
  shared: TokenGroup;
}

export interface TokenSources {
  /** Tier 1: raw scales (palette, spacing, radii, type, borders, motion). */
  primitives: TokenGroup;
  /** Brand ramps and brand-wide shared roles (fonts, control and surface radius). */
  brands: Record<string, BrandSource>;
  /** Tier 2: semantic color roles, one set per color theme. */
  themes: Record<"light" | "dark", TokenGroup>;
  /** Tier 2: theme-independent system roles (control sizing, borders, shadows, focus). */
  system: TokenGroup;
  /** Tier 3: component tokens such as `button.padding-x-md` or `card.shadow`. */
  components: TokenGroup;
}

export interface FlatToken {
  /** Dot path inside its layer, e.g. `color.ink.600` or `button.radius`. */
  path: string;
  value: string | number;
  type: TokenType | undefined;
  description?: string;
}

export type ThemeName = "light" | "dark";
