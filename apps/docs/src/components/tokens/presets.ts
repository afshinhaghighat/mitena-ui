import { OVERRIDE_FORMAT_VERSION, type ThemeOverride } from "@mitena-ui/tokens";

/**
 * A flat token map keyed by "<section>:<path>", e.g. "system:control.height-md"
 * or "components:button.radius". Sections are the override sections.
 */
export type TokenMap = Record<string, string>;
export type Section = "shared" | "system" | "components" | "primitives";

export interface Control {
  key: string;
  label: string;
  kind: "px" | "select" | "weight" | "em";
  min?: number;
  max?: number;
  step?: number;
  /** Value shown when the token is not overridden. */
  initial: string;
  options?: { value: string; label: string }[];
  hint?: string;
}

export const SHADOWS = [
  { value: "{shadow.none}", label: "None" },
  { value: "{shadow.xs}", label: "XS · resting" },
  { value: "{shadow.sm}", label: "SM" },
  { value: "{shadow.md}", label: "MD · hover" },
  { value: "{shadow.lg}", label: "LG · menus" },
  { value: "{shadow.overlay}", label: "Overlay" },
  { value: "{shadow.xl}", label: "XL · dialogs" },
  { value: "4px 4px 0 0 {text}", label: "Hard offset" },
];

const WEIGHTS = [400, 500, 600, 700, 800].map((w) => ({ value: String(w), label: String(w) }));

/** The knobs shown in the playground and the theme editor, grouped. */
export const CONTROL_GROUPS: { title: string; description: string; controls: Control[] }[] = [
  {
    title: "Density",
    description: "System roles. Every button, input, select and segmented control follows them.",
    controls: [
      { key: "system:control.height-sm", label: "Control height · small", kind: "px", min: 24, max: 44, initial: "32px" },
      { key: "system:control.height-md", label: "Control height · medium", kind: "px", min: 28, max: 56, initial: "40px" },
      { key: "system:control.height-lg", label: "Control height · large", kind: "px", min: 36, max: 64, initial: "48px" },
      { key: "system:control.padding-x-md", label: "Control padding", kind: "px", min: 6, max: 32, initial: "16px" },
      { key: "system:control.font-size-md", label: "Control text size", kind: "px", min: 11, max: 18, initial: "14px" },
      { key: "system:inset.md", label: "Surface padding", kind: "px", min: 8, max: 40, initial: "20px", hint: "Cards and popovers" },
    ],
  },
  {
    title: "Shape",
    description: "Brand roles and border widths. Components inherit them unless a component token says otherwise.",
    controls: [
      { key: "shared:radius-control", label: "Control radius", kind: "px", min: 0, max: 28, initial: "6px" },
      { key: "shared:radius-surface", label: "Surface radius", kind: "px", min: 0, max: 36, initial: "16px" },
      { key: "system:border-width.control", label: "Control border", kind: "px", min: 0, max: 4, step: 0.5, initial: "1px" },
      { key: "system:border-width.surface", label: "Surface border", kind: "px", min: 0, max: 4, step: 0.5, initial: "1px" },
      { key: "system:focus.width", label: "Focus ring", kind: "px", min: 1, max: 4, step: 0.5, initial: "2px" },
    ],
  },
  {
    title: "Buttons",
    description: "Component tokens: they change buttons and nothing else.",
    controls: [
      { key: "components:button.radius", label: "Radius", kind: "px", min: 0, max: 32, initial: "6px", hint: "999 = pill" },
      { key: "components:button.padding-x-md", label: "Padding", kind: "px", min: 6, max: 40, initial: "16px" },
      { key: "components:button.font-weight", label: "Font weight", kind: "weight", initial: "600", options: WEIGHTS },
      { key: "components:button.letter-spacing", label: "Letter spacing", kind: "em", min: -0.04, max: 0.12, step: 0.01, initial: "0em" },
      { key: "components:button.shadow", label: "Shadow", kind: "select", initial: "{shadow.none}", options: SHADOWS },
    ],
  },
  {
    title: "Cards, inputs and badges",
    description: "More component tokens. Each one is a single CSS variable you can also set yourself.",
    controls: [
      { key: "components:card.shadow", label: "Card shadow", kind: "select", initial: "{shadow.xs}", options: SHADOWS },
      { key: "components:card.radius", label: "Card radius", kind: "px", min: 0, max: 40, initial: "16px" },
      { key: "components:input.radius", label: "Input radius", kind: "px", min: 0, max: 28, initial: "6px" },
      { key: "components:input.padding-x", label: "Input padding", kind: "px", min: 4, max: 28, initial: "12px" },
      { key: "components:badge.radius", label: "Badge radius", kind: "px", min: 0, max: 16, initial: "999px" },
      { key: "components:badge.font-size", label: "Badge text size", kind: "px", min: 10, max: 15, initial: "12px" },
      { key: "components:tabs.indicator-height", label: "Tab indicator", kind: "px", min: 0, max: 6, initial: "3px" },
    ],
  },
];

export const PRESETS: Record<string, { description: string; tokens: TokenMap }> = {
  Default: { description: "Mitena UI as it ships.", tokens: {} },
  Compact: {
    description: "Dense data apps: smaller controls and tighter surfaces.",
    tokens: {
      "system:control.height-sm": "28px",
      "system:control.height-md": "32px",
      "system:control.height-lg": "40px",
      "system:control.padding-x-md": "12px",
      "system:control.font-size-md": "13px",
      "system:inset.md": "14px",
      "components:table.row-height": "36px",
      "components:tabs.padding-y": "8px",
      "shared:radius-control": "4px",
      "shared:radius-surface": "10px",
    },
  },
  Comfortable: {
    description: "Touch-first: taller controls and roomier cards.",
    tokens: {
      "system:control.height-sm": "38px",
      "system:control.height-md": "48px",
      "system:control.height-lg": "56px",
      "system:control.padding-x-md": "22px",
      "system:control.font-size-md": "16px",
      "system:inset.md": "28px",
      "shared:radius-control": "10px",
      "shared:radius-surface": "22px",
    },
  },
  Pill: {
    description: "Fully rounded controls with soft, floating cards.",
    tokens: {
      "components:button.radius": "999px",
      "components:input.radius": "999px",
      "components:input.padding-x": "18px",
      "components:button.padding-x-md": "22px",
      "components:segmented.radius": "999px",
      "components:card.radius": "28px",
      "components:card.shadow": "{shadow.lg}",
      "system:border-width.surface": "0px",
    },
  },
  Brutalist: {
    description: "Hard edges, thick borders and offset shadows.",
    tokens: {
      "shared:radius-control": "0px",
      "shared:radius-surface": "0px",
      "system:border-width.control": "2px",
      "system:border-width.surface": "2px",
      "system:focus.width": "3px",
      "components:card.border": "{text}",
      "components:input.border": "{text}",
      "components:card.shadow": "4px 4px 0 0 {text}",
      "components:button.shadow": "3px 3px 0 0 {text}",
      "components:button.font-weight": "800",
      "components:button.letter-spacing": "0.04em",
      "components:badge.radius": "0px",
      "components:tabs.indicator-height": "4px",
    },
  },
  Soft: {
    description: "Borderless surfaces lifted by shadow.",
    tokens: {
      "system:border-width.surface": "0px",
      "system:border-width.control": "0px",
      "components:input.bg": "{surface-sunken}",
      "components:card.shadow": "{shadow.overlay}",
      "components:button.shadow": "{shadow.sm}",
      "shared:radius-control": "12px",
      "shared:radius-surface": "24px",
      "components:button.font-weight": "500",
    },
  },
};

/** Builds a format-0.2 override from a token map. */
export function toOverride(name: string, tokens: TokenMap, extra: Partial<ThemeOverride> = {}): ThemeOverride {
  const override: ThemeOverride = { mitena: OVERRIDE_FORMAT_VERSION, name, ...extra };
  for (const [key, value] of Object.entries(tokens)) {
    const [section, path] = key.split(":") as [Section, string];
    const bucket = ((override as unknown as Record<string, Record<string, string>>)[section] ??= {});
    bucket[path] = value;
  }
  return override;
}

/** Reads the token map back out of an override (the inverse of {@link toOverride}). */
export function fromOverride(override: ThemeOverride): TokenMap {
  const out: TokenMap = {};
  for (const section of ["shared", "system", "components", "primitives"] as const) {
    for (const [path, value] of Object.entries(override[section] ?? {})) out[`${section}:${path}`] = value;
  }
  return out;
}

export const numberOf = (v: string | undefined, fallback: string) => parseFloat(v ?? fallback);
