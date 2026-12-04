import primitives from "./sources/primitives.json" with { type: "json" };
import components from "./sources/components.json" with { type: "json" };
import light from "./sources/themes/light.json" with { type: "json" };
import dark from "./sources/themes/dark.json" with { type: "json" };
import motif from "./sources/brands/motif.json" with { type: "json" };
import pomegranate from "./sources/brands/pomegranate.json" with { type: "json" };
import type { BrandSource, TokenGroup, TokenSources } from "./types.ts";

/** The committed, versioned token sources that ship with Motifspan. */
export const sources: TokenSources = {
  primitives: primitives as unknown as TokenGroup,
  components: components as unknown as TokenGroup,
  themes: { light: light as unknown as TokenGroup, dark: dark as unknown as TokenGroup },
  brands: {
    motif: motif as unknown as BrandSource,
    pomegranate: pomegranate as unknown as BrandSource,
  },
};
