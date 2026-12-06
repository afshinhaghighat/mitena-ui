import primitives from "./sources/primitives.json" with { type: "json" };
import system from "./sources/system.json" with { type: "json" };
import components from "./sources/components.json" with { type: "json" };
import light from "./sources/themes/light.json" with { type: "json" };
import dark from "./sources/themes/dark.json" with { type: "json" };
import mitena from "./sources/brands/mitena.json" with { type: "json" };
import pomegranate from "./sources/brands/pomegranate.json" with { type: "json" };
import type { BrandSource, TokenGroup, TokenSources } from "./types.ts";

/** The committed, versioned token sources that ship with Mitena. */
export const sources: TokenSources = {
  primitives: primitives as unknown as TokenGroup,
  system: system as unknown as TokenGroup,
  components: components as unknown as TokenGroup,
  themes: { light: light as unknown as TokenGroup, dark: dark as unknown as TokenGroup },
  brands: {
    mitena: mitena as unknown as BrandSource,
    pomegranate: pomegranate as unknown as BrandSource,
  },
};
