/**
 * Variant contracts: the single source of truth for each component's public
 * variant names and values. Adapters, Storybook controls, the docs and the
 * registry's Figma mapping validation all read these, so a variant value that
 * is not listed here cannot ship in one adapter and be missing in another.
 */
export interface VariantContract<V extends Record<string, readonly string[]> = Record<string, readonly string[]>> {
  /** Stable Motifspan ID, e.g. `motifspan/button`. */
  id: string;
  /** Root class name in the styling contract. */
  className: string;
  variants: V;
  defaults: { [K in keyof V]: V[K][number] };
  /** Named parts exposed as `data-part` hooks. */
  parts: readonly string[];
  /** Supported state hooks, rendered as `data-*` attributes. */
  states: readonly string[];
}

function contract<const V extends Record<string, readonly string[]>>(c: VariantContract<V>): VariantContract<V> {
  return c;
}

export const buttonContract = contract({
  id: "motifspan/button",
  className: "ms-button",
  variants: {
    intent: ["primary", "secondary", "ghost", "danger"],
    size: ["sm", "md", "lg"],
  },
  defaults: { intent: "primary", size: "md" },
  parts: ["icon", "label", "spinner"],
  states: ["loading", "disabled"],
});

export const iconButtonContract = contract({
  id: "motifspan/icon-button",
  className: "ms-icon-button",
  variants: { intent: ["primary", "secondary", "ghost", "danger"], size: ["sm", "md", "lg"] },
  defaults: { intent: "ghost", size: "md" },
  parts: ["icon"],
  states: ["disabled"],
});

export const dialogContract = contract({
  id: "motifspan/dialog",
  className: "ms-dialog",
  variants: { size: ["sm", "md", "lg"], placement: ["center", "end", "start"] },
  defaults: { size: "md", placement: "center" },
  parts: ["header", "title", "description", "body", "footer", "close"],
  states: ["open"],
});

export const badgeContract = contract({
  id: "motifspan/badge",
  className: "ms-badge",
  variants: { tone: ["neutral", "brand", "accent", "success", "warning", "danger", "info"] },
  defaults: { tone: "neutral" },
  parts: ["dot"],
  states: [],
});

export const cardContract = contract({
  id: "motifspan/card",
  className: "ms-card",
  variants: { variant: ["raised", "outlined", "sunken"], padding: ["none", "sm", "md", "lg"] },
  defaults: { variant: "raised", padding: "md" },
  parts: ["header", "title", "body", "footer", "media"],
  states: ["interactive"],
});

export const calloutContract = contract({
  id: "motifspan/callout",
  className: "ms-callout",
  variants: { tone: ["info", "success", "warning", "danger", "neutral"] },
  defaults: { tone: "info" },
  parts: ["icon", "title", "body"],
  states: [],
});

export const skeletonContract = contract({
  id: "motifspan/skeleton",
  className: "ms-skeleton",
  variants: { shape: ["text", "rect", "circle"] },
  defaults: { shape: "text" },
  parts: [],
  states: [],
});

export const contracts = {
  button: buttonContract,
  "icon-button": iconButtonContract,
  dialog: dialogContract,
  badge: badgeContract,
  card: cardContract,
  callout: calloutContract,
  skeleton: skeletonContract,
} as const;

export type ContractVariants<C> = C extends VariantContract<infer V> ? { [K in keyof V]?: V[K][number] } : never;

/** Fills in defaults and drops unknown values (falling back to the default). */
export function resolveVariants<V extends Record<string, readonly string[]>>(
  c: VariantContract<V>,
  input: { [K in keyof V]?: string | undefined },
): { [K in keyof V]: V[K][number] } {
  const out = { ...c.defaults };
  for (const key of Object.keys(c.variants) as (keyof V)[]) {
    const value = input[key];
    if (value !== undefined && (c.variants[key] as readonly string[]).includes(value)) {
      out[key] = value as V[typeof key][number];
    }
  }
  return out;
}

/** `{ intent: "primary" }` → `{ "data-intent": "primary" }` */
export function variantAttributes(variants: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(variants)) if (v !== undefined) out[`data-${k}`] = v;
  return out;
}

export function isValidVariant(c: VariantContract, key: string, value: string): boolean {
  return (c.variants[key] as readonly string[] | undefined)?.includes(value) ?? false;
}
