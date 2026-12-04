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
  | "number";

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
  primitives: TokenGroup;
  brands: Record<string, BrandSource>;
  themes: Record<"light" | "dark", TokenGroup>;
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
