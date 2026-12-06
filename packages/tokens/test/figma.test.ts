import { describe, expect, it } from "vitest";
import { buildOverrideCss, canonicalTokenName, detectFormat, exportTokens, importTokens, sources } from "../src/index.ts";

// Shape of Figma's native "Export variables" (DTCG) output for one mode.
const figmaLight = {
  components: {
    button: {
      "padding-x-md": { $type: "number", $value: 20, $extensions: { "com.figma.scopes": ["GAP"] } },
      radius: { $type: "number", $value: 999 },
      "primary-bg": { $type: "color", $value: { colorSpace: "srgb", components: [0.06, 0.49, 0.55], alpha: 1, hex: "#0F7D8C" } },
    },
    card: { shadow: { $type: "shadow", $value: { color: "#00000026", offsetX: { value: 0, unit: "px" }, offsetY: { value: 8, unit: "px" }, blur: { value: 24, unit: "px" }, spread: { value: -6, unit: "px" } } } },
  },
  semantic: {
    surface: { $type: "color", $value: { colorSpace: "srgb", components: [0.98, 0.99, 0.99], hex: "#FBFDFD" } },
  },
  system: { control: { "height-md": { $type: "dimension", $value: { value: 44, unit: "px" } } } },
  primitives: { space: { "4": { $type: "dimension", $value: { value: 1.125, unit: "rem" } } } },
  brand: { "600": { $type: "color", $value: "#0f7c8c" } },
  marketing: { hero: { $type: "color", $value: "#ff00aa" } },
};

// Tokens Studio multi-set file with references, math, a boxShadow and named weights.
const studio = {
  global: {
    spacing: { base: { value: "8", type: "spacing" } },
    radii: { pill: { value: "999", type: "borderRadius" } },
  },
  "theme/dark": {
    surface: { value: "#0d1517", type: "color" },
  },
  components: {
    button: {
      "padding-x-lg": { value: "{spacing.base} * 3", type: "spacing" },
      radius: { value: "{radii.pill}", type: "borderRadius" },
      "font-weight": { value: "Bold", type: "fontWeights" },
    },
    card: {
      radius: { value: "{radius-surface}", type: "borderRadius" },
      shadow: { value: { x: "0", y: "4", blur: "16", spread: "0", color: "rgba(0,0,0,0.2)", type: "dropShadow" }, type: "boxShadow" },
    },
    Dialog: { titleFontSize: { value: "22", type: "fontSizes" } },
  },
  $themes: [],
  $metadata: { tokenSetOrder: ["global", "theme/dark", "components"] },
};

describe("token import", () => {
  it("detects the format", () => {
    expect(detectFormat(figmaLight)).toBe("dtcg");
    expect(detectFormat(studio)).toBe("tokens-studio");
  });

  it("normalizes names across separators, case and tiers", () => {
    expect(canonicalTokenName("components/Button/paddingXMd")).toBe("components-button-padding-x-md");
    expect(canonicalTokenName("button.height-md")).toBe("button-height-md");
  });

  it("maps Figma variables onto every tier", () => {
    const { override, report } = importTokens({ name: "Light.tokens.json", data: figmaLight }, sources, { name: "caspian" });
    expect(report.format).toBe("dtcg");
    expect(override.components).toMatchObject({ "button.padding-x-md": "20px", "button.radius": "999px", "button.primary-bg": "#0f7d8c" });
    expect(override.components?.["card.shadow"]).toBe("0px 8px 24px -6px rgb(0 0 0 / 0.149)");
    expect(override.light?.surface).toBe("#fbfdfd");
    expect(override.system?.["control.height-md"]).toBe("44px");
    expect(override.primitives?.["space.4"]).toBe("1.125rem");
    expect((override.ramps?.brand as Record<string, string>)["600"]).toBe("#0f7c8c");
    expect(Object.keys(override.ramps?.brand as object)).toHaveLength(11);
    expect(report.unmapped.map((u) => u.source)).toEqual(["marketing/hero"]);
  });

  it("reads Tokens Studio sets, references and math", () => {
    const { override, report } = importTokens(studio, sources);
    expect(report.format).toBe("tokens-studio");
    expect(override.components?.["button.padding-x-lg"]).toBe("calc(8px * 3)");
    expect(override.components?.["button.radius"]).toBe("999px");
    expect(override.components?.["button.font-weight"]).toBe("700");
    expect(override.components?.["card.radius"]).toBe("{radius-surface}");
    expect(override.components?.["card.shadow"]).toBe("0px 4px 16px 0px rgba(0,0,0,0.2)");
    expect(override.components?.["dialog.title-font-size"]).toBe("22px");
    expect(override.dark?.surface).toBe("#0d1517");
    expect(report.unmapped.map((u) => u.source).sort()).toEqual(["radii/pill", "spacing/base"]);
  });

  it("suggests close names for tokens that do not match", () => {
    const { report } = importTokens({ button: { "paddin-x-md": { $value: "12px", $type: "dimension" } } }, sources);
    expect(report.unmapped[0]?.suggestions).toContain("button.padding-x-md");
  });

  it("produces override CSS that compiles", () => {
    const { override } = importTokens(studio, sources, { name: "acme" });
    const css = buildOverrideCss(override);
    expect(css).toContain("--mi-button-padding-x-lg: calc(8px * 3);");
    expect(css).toContain("--mi-card-radius: var(--mi-radius-surface);");
  });
});

describe("token export", () => {
  it("round-trips a DTCG export without losing a token", () => {
    const exported = exportTokens(sources, { format: "dtcg", theme: "dark" });
    const { override, report } = importTokens({ data: exported, mode: "dark" }, sources);
    expect(report.unmapped).toEqual([]);
    expect(override.components?.["button.radius"]).toBe("{radius-control}");
    expect(override.components?.["menu.item-radius"]).toBe("calc({menu.radius} - 2px)");
    expect(override.system?.["shadow.xl"]).toBe("0px 24px 64px -12px {shadow-color}, 0px 2px 6px 0px {shadow-color}");
    expect(override.primitives?.["space.4"]).toBe("16px");
    expect(override.dark?.surface).toBe("{neutral.950}");
  });

  it("writes a Tokens Studio file with sets and Light/Dark themes", () => {
    const out = exportTokens(sources, { format: "tokens-studio" }) as Record<string, any>;
    expect(Object.keys(out.$metadata.tokenSetOrder)).toHaveLength(6);
    expect(out.components.button.radius).toMatchObject({ value: "{radius-control}", type: "borderRadius" });
    expect(out.$themes[1].selectedTokenSets["theme/dark"]).toBe("enabled");
    const { report } = importTokens(out, sources);
    expect(report.unmapped).toEqual([]);
  });
});
