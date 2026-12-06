/** Sample design-token files for the in-browser importer. */

/** What Figma's "Export variables" writes for one mode (DTCG, FLOAT variables as numbers). */
export const FIGMA_SAMPLE = {
  "Mitena UI · Brand": {
    brand: {
      "500": { $type: "color", $value: { colorSpace: "srgb", components: [0.078, 0.6, 0.62], alpha: 1, hex: "#14999E" } },
      "600": { $type: "color", $value: { colorSpace: "srgb", components: [0.051, 0.49, 0.51], alpha: 1, hex: "#0D7D82" } },
      "700": { $type: "color", $value: { colorSpace: "srgb", components: [0.043, 0.39, 0.42], alpha: 1, hex: "#0B636B" } },
    },
    "radius-control": { $type: "number", $value: 999, $extensions: { "com.figma.scopes": ["CORNER_RADIUS"] } },
    "radius-surface": { $type: "number", $value: 24 },
  },
  "Mitena UI · System": {
    control: {
      "height-md": { $type: "number", $value: 44, $extensions: { "com.figma.scopes": ["WIDTH_HEIGHT"] } },
      "padding-x-md": { $type: "number", $value: 22 },
    },
  },
  "Mitena UI · Components": {
    button: {
      "font-weight": { $type: "number", $value: 700 },
      shadow: { $type: "shadow", $value: { color: "#0D7D8240", offsetX: { value: 0, unit: "px" }, offsetY: { value: 6, unit: "px" }, blur: { value: 16, unit: "px" }, spread: { value: -6, unit: "px" } } },
    },
    card: {
      padding: { $type: "number", $value: 28 },
      shadow: { $type: "shadow", $value: [
        { color: "#0B2A2C14", offsetX: { value: 0, unit: "px" }, offsetY: { value: 18, unit: "px" }, blur: { value: 40, unit: "px" }, spread: { value: -12, unit: "px" } },
        { color: "#0B2A2C0F", offsetX: { value: 0, unit: "px" }, offsetY: { value: 1, unit: "px" }, blur: { value: 3, unit: "px" }, spread: { value: 0, unit: "px" } },
      ] },
      "border-width": { $type: "number", $value: 0 },
    },
    badge: { "font-weight": { $type: "number", $value: 700 } },
    tabs: { "indicator-height": { $type: "number", $value: 4 } },
  },
  Marketing: {
    "hero-gradient": { $type: "color", $value: { colorSpace: "srgb", components: [1, 0.4, 0.6], hex: "#FF6699" } },
  },
};

/** A Tokens Studio multi-set file with references and math. */
export const TOKENS_STUDIO_SAMPLE = {
  core: {
    spacing: { unit: { value: "4", type: "spacing" } },
    radii: { none: { value: "0", type: "borderRadius" }, chip: { value: "4", type: "borderRadius" } },
    ink: { value: "#1c1917", type: "color" },
  },
  "theme/light": {
    surface: { value: "#fffdf7", type: "color" },
    "surface-raised": { value: "#ffffff", type: "color" },
  },
  "theme/dark": {
    surface: { value: "#141210", type: "color" },
  },
  components: {
    Button: {
      radius: { value: "{radii.none}", type: "borderRadius" },
      paddingXMd: { value: "{spacing.unit} * 5", type: "spacing" },
      fontWeight: { value: "ExtraBold", type: "fontWeights" },
      letterSpacing: { value: "0.06em", type: "letterSpacing" },
      shadow: { value: { x: "3", y: "3", blur: "0", spread: "0", color: "{ink}", type: "dropShadow" }, type: "boxShadow" },
    },
    Card: {
      radius: { value: "{radii.none}", type: "borderRadius" },
      border: { value: "{ink}", type: "color" },
      shadow: { value: { x: "6", y: "6", blur: "0", spread: "0", color: "{ink}", type: "dropShadow" }, type: "boxShadow" },
    },
    Input: {
      radius: { value: "{radii.none}", type: "borderRadius" },
      border: { value: "{ink}", type: "color" },
    },
    Badge: { radius: { value: "{radii.chip}", type: "borderRadius" } },
    Segmented: { radius: { value: "{radii.none}", type: "borderRadius" } },
  },
  $themes: [{ id: "light", name: "Light", selectedTokenSets: { core: "source", "theme/light": "enabled", components: "enabled" } }],
  $metadata: { tokenSetOrder: ["core", "theme/light", "theme/dark", "components"] },
};
