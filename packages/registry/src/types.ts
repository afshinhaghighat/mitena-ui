/** Framework adapters a registry entry can describe. */
export const ADAPTERS = ["react", "astro", "alpine", "html", "vue", "angular"] as const;
export type AdapterName = (typeof ADAPTERS)[number];

export type AdapterStatus = "supported" | "experimental" | "unavailable";
export type ComponentStatus = "stable" | "experimental" | "deprecated";

export interface AdapterEntry {
  status: AdapterStatus;
  /** npm package that exports the component, e.g. `@motifspan/react`. */
  package?: string;
  /** Named export (React/Alpine) or component file (Astro), e.g. `Button`. */
  export?: string;
  /** Import path when it differs from the package root, e.g. `@motifspan/astro/Button.astro`. */
  importPath?: string;
  /** Repo-relative path to a runnable example. */
  example?: string;
  /** Short note shown in the docs framework switch, e.g. why it is unavailable. */
  note?: string;
}

export type FigmaPropertyType = "variant" | "text" | "boolean" | "instance-swap";

export interface FigmaPropertyMapping {
  type: FigmaPropertyType;
  /** The code prop it maps to, e.g. `intent`. */
  prop: string;
  /** Figma value → code value, for variant properties. */
  values?: Record<string, string>;
}

export interface FigmaMapping {
  /**
   * The Figma component (set) name. Together with the `msid:` marker in the
   * component description this survives file duplication; file keys and node
   * IDs do not, so they live in a separate links file per kit copy.
   */
  component: string;
  properties?: Record<string, FigmaPropertyMapping>;
  /** Behavior a static mockup cannot show, documented for implementers. */
  behaviorNotes?: string[];
}

export interface ComponentEntry {
  /** Stable ID: `<scope>/<kebab-name>`, e.g. `motifspan/button` or `acme/order-summary`. */
  id: string;
  name: string;
  status: ComponentStatus;
  category: string;
  description: string;
  /** Key of the variant contract in `@motifspan/core`, when there is one. */
  contract?: string;
  figma?: FigmaMapping;
  adapters: Partial<Record<AdapterName, AdapterEntry>>;
  /** Other registry IDs this component composes. */
  dependencies?: string[];
  /** Declared states (ready/loading/error…), each needs a story or example. */
  states?: string[];
  docs?: string;
  story?: string;
  /** Test fixture path. */
  fixture?: string;
  since: string;
}

/** An explicit, testable mapping that replaces upstream resolution for one Figma component. */
export interface RegistryOverride {
  figmaComponent: string;
  id: string;
  reason?: string;
}

export interface Registry {
  $schema?: string;
  /** Package that owns this registry, e.g. `@motifspan/registry` or `@acme/motifspan-extension`. */
  name: string;
  version: string;
  /** For extensions: the upstream registry package and the supported semver range. */
  extends?: { registry: string; range: string };
  components: ComponentEntry[];
  overrides?: RegistryOverride[];
}

/** Figma file/node references for one copy of the design kit. */
export interface FigmaLinks {
  fileKey: string | null;
  fileUrl?: string;
  /** Stable ID → node reference. `null` means the mapping is unresolved. */
  nodes: Record<string, { nodeId: string } | null>;
}

export type DiagnosticLevel = "error" | "warning";

export interface Diagnostic {
  level: DiagnosticLevel;
  code: string;
  message: string;
  /** What to do about it. */
  hint?: string;
  /** Where: an entry ID, a Figma node ID or a file. */
  at?: string;
}
