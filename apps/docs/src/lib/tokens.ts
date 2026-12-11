import { cssVar, flatten, layeredTokens, referenceOf, referencesIn, resolveTokens, sources, tailwindEntryFor, type Layer, type ThemeName } from "@mitena-ui/tokens";

/** Component token groups that style each docs component page. */
export const TOKEN_GROUPS_BY_SLUG: Record<string, string[]> = {
  button: ["button"],
  "button-group": ["button"],
  "icon-button": ["icon-button", "button"],
  input: ["input", "field"],
  textarea: ["input", "field"],
  select: ["input", "field"],
  "input-group": ["input"],
  "search-box": ["input"],
  field: ["field", "input"],
  checkbox: ["checkbox"],
  "radio-group": ["checkbox"],
  switch: ["switch"],
  "segmented-control": ["segmented"],
  card: ["card"],
  dialog: ["dialog"],
  "alert-dialog": ["dialog"],
  drawer: ["dialog"],
  popover: ["popover"],
  menu: ["menu"],
  "context-menu": ["menu", "popover"],
  tooltip: ["tooltip"],
  toast: ["toast"],
  badge: ["badge"],
  callout: ["callout"],
  tabs: ["tabs"],
  accordion: ["accordion"],
  "data-table": ["table"],
  avatar: ["avatar"],
  "avatar-group": ["avatar"],
  progress: ["progress"],
  pagination: ["pagination"],
  header: ["nav"],
  "nav-list": ["nav"],
  "app-shell": ["nav"],
};

export interface TokenRow {
  path: string;
  variable: string;
  /** Raw value from the source, e.g. `{control.height-md}`. */
  value: string;
  type: string;
  description?: string;
  utility: string | null;
  light: string;
  dark: string;
}

const resolvedLight = resolveTokens(sources, "mitena", "light");
const resolvedDark = resolveTokens(sources, "mitena", "dark");

/** Turns `{path}` references into readable `--mi-*` names for display. */
export const showValue = (value: string | number) => String(value).replace(/\{([^{}]+)\}/g, (_, p: string) => cssVar(p));

export function tokenRows(group: string): TokenRow[] {
  const node = (sources.components as Record<string, unknown>)[group];
  if (!node || typeof node !== "object") return [];
  return flatten({ [group]: node } as never).map((t) => ({
    path: t.path,
    variable: cssVar(t.path),
    value: String(t.value),
    type: t.type ?? "",
    ...(t.description ? { description: t.description } : {}),
    utility: tailwindEntryFor(t.path, t.type)?.utility ?? null,
    light: String(resolvedLight.get(t.path)?.value ?? ""),
    dark: String(resolvedDark.get(t.path)?.value ?? ""),
  }));
}

export function groupDescription(group: string): string {
  const node = (sources.components as Record<string, { $description?: string }>)[group];
  return node?.$description ?? "";
}

export const componentGroups = Object.keys(sources.components).filter((k) => !k.startsWith("$"));
export const componentTokenCount = componentGroups.reduce((n, g) => n + tokenRows(g).length, 0);

export interface ChainStep {
  path: string;
  variable: string;
  layer: Layer;
  value: string;
}

const LAYER_TIER: Record<Layer, string> = {
  component: "Component",
  system: "System",
  semantic: "Semantic",
  shared: "Brand role",
  ramp: "Brand ramp",
  primitive: "Primitive",
};
export const tierLabel = (layer: Layer) => LAYER_TIER[layer];

/** Follows a token through every alias down to its literal value. */
export function chainOf(path: string, theme: ThemeName = "light"): ChainStep[] {
  const index = new Map(layeredTokens(sources, "mitena", theme).map((t) => [t.path, t] as const));
  const resolved = theme === "light" ? resolvedLight : resolvedDark;
  const steps: ChainStep[] = [];
  let current: string | null = path;
  const seen = new Set<string>();
  while (current && !seen.has(current)) {
    seen.add(current);
    const token = index.get(current);
    if (!token) break;
    steps.push({ path: current, variable: cssVar(current), layer: token.layer, value: String(token.value) });
    const ref = referenceOf(token.value);
    if (ref) current = ref;
    else {
      const inner = referencesIn(token.value);
      if (inner.length === 1 && token.layer !== "primitive") current = inner[0]!;
      else current = null;
    }
  }
  const last = steps[steps.length - 1];
  if (last) last.value = String(resolved.get(last.path)?.value ?? last.value);
  return steps;
}

/** Counts per tier, for the overview. */
export const tierCounts = {
  primitives: flatten(sources.primitives).length,
  semantic: flatten(sources.themes.light).length + flatten(sources.brands.mitena!.shared).length,
  system: flatten(sources.system).length,
  components: componentTokenCount,
};

export const systemRows = flatten(sources.system).map((t) => ({
  path: t.path,
  variable: cssVar(t.path),
  value: String(t.value),
  description: t.description ?? "",
  utility: tailwindEntryFor(t.path, t.type)?.utility ?? (t.path.startsWith("shadow.") ? `shadow-mi-${t.path.split(".")[1]}` : null),
  light: String(resolvedLight.get(t.path)?.value ?? ""),
}));
