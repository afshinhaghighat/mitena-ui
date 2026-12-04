import registryJson from "./data/registry.json" with { type: "json" };
import linksJson from "./data/figma-links.json" with { type: "json" };
import type { FigmaLinks, Registry } from "./types.ts";

/** The upstream Motifspan registry shipped with this package version. */
export const registry = registryJson as unknown as Registry;
/** Figma references for the official kit copy. `null` entries are unresolved. */
export const figmaLinks = linksJson as unknown as FigmaLinks;
