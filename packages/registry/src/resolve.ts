import { contracts, type VariantContract } from "@motifspan/core";
import type { AdapterName, ComponentEntry, Diagnostic, Registry } from "./types.ts";

/**
 * A Figma node as recorded from the official Figma MCP server's design
 * context (or the REST API), trimmed to what resolution needs. Checked-in
 * fixtures use this shape so the whole flow runs offline.
 */
export interface FigmaNode {
  id: string;
  name: string;
  type: "FRAME" | "INSTANCE" | "TEXT" | "GROUP" | "COMPONENT" | string;
  /** For instances: the main component and its set. */
  mainComponent?: { name: string; componentSetName?: string; description?: string };
  componentProperties?: Record<string, { type: "VARIANT" | "TEXT" | "BOOLEAN" | "INSTANCE_SWAP"; value: string | boolean }>;
  /** Variables bound to fills, strokes, spacing… e.g. `{ fill: "ms/surface-raised" }`. */
  boundVariables?: Record<string, string>;
  characters?: string;
  children?: FigmaNode[];
}

export interface FigmaFixture {
  $comment?: string;
  source: string;
  fileKey?: string;
  node: FigmaNode;
}

export interface ResolvedInstance {
  nodeId: string;
  nodeName: string;
  id: string;
  via: "msid" | "override" | "component-name";
  registry: string;
  importStatement: string | null;
  exportName: string | null;
  props: Record<string, string | boolean>;
  snippet: string | null;
  children: ResolvedInstance[];
}

export interface ResolveReport {
  framework: AdapterName;
  root: string;
  resolved: ResolvedInstance[];
  tokens: { variable: string; token: string; known: boolean }[];
  diagnostics: Diagnostic[];
}

export interface ResolveOptions {
  framework: AdapterName;
  /** Fork/extension registries first; their overrides win. Upstream last. */
  registries: Registry[];
  /** Known semantic token names (without `--ms-`), to check bound variables. */
  tokenNames?: Iterable<string>;
  contracts?: Record<string, VariantContract>;
}

const MSID = /msid:([a-z0-9-]+\/[a-z0-9-]+)/;

function importFor(entry: ComponentEntry, framework: AdapterName): { statement: string | null; name: string | null } {
  const adapter = entry.adapters[framework];
  if (!adapter || adapter.status === "unavailable" || !adapter.package || !adapter.export) return { statement: null, name: null };
  if (framework === "astro") return { statement: `import ${adapter.export} from "${adapter.importPath ?? `${adapter.package}/${adapter.export}.astro`}";`, name: adapter.export };
  if (framework === "html" || framework === "alpine") return { statement: adapter.importPath ? `import "${adapter.importPath}";` : null, name: adapter.export };
  return { statement: `import { ${adapter.export} } from "${adapter.importPath ?? adapter.package}";`, name: adapter.export };
}

function jsxValue(value: string | boolean): string {
  if (value === true) return "";
  return typeof value === "string" ? `"${value.replace(/"/g, "&quot;")}"` : `{${value}}`;
}

/**
 * Resolves the Figma instances in a frame against the active registries.
 * It never guesses: a node that matches no entry is reported, not mapped to a
 * look-alike component, and a variant value outside the code contract is an
 * error rather than silently dropped.
 */
export function resolveFigma(fixture: FigmaFixture, options: ResolveOptions): ResolveReport {
  const known = options.contracts ?? (contracts as unknown as Record<string, VariantContract>);
  const diagnostics: Diagnostic[] = [];
  const tokens: ResolveReport["tokens"] = [];
  const tokenSet = new Set(options.tokenNames ?? []);

  const byId = new Map<string, { entry: ComponentEntry; registry: string }>();
  const byFigma = new Map<string, { entry: ComponentEntry; registry: string }>();
  const overrides = new Map<string, string>();
  // Later registries (upstream) never replace earlier ones (forks).
  for (const registry of options.registries) {
    for (const o of registry.overrides ?? []) if (!overrides.has(o.figmaComponent)) overrides.set(o.figmaComponent, o.id);
    for (const entry of registry.components) {
      if (!byId.has(entry.id)) byId.set(entry.id, { entry, registry: registry.name });
      if (entry.figma && !byFigma.has(entry.figma.component)) byFigma.set(entry.figma.component, { entry, registry: registry.name });
    }
  }

  const collectTokens = (node: FigmaNode) => {
    for (const variable of Object.values(node.boundVariables ?? {})) {
      const token = variable.replace(/^ms\//, "").replace(/\//g, "-");
      const isKnown = tokenSet.size === 0 || tokenSet.has(token);
      if (!tokens.some((t) => t.variable === variable)) tokens.push({ variable, token: `--ms-${token}`, known: isKnown });
      if (!isKnown) {
        diagnostics.push({ level: "warning", code: "MSR105", at: node.id, message: `Variable "${variable}" on "${node.name}" has no matching Motifspan token.`, hint: "Map it to an existing semantic token, or propose a new token in the token sources before using it." });
      }
    }
  };

  const visit = (node: FigmaNode): ResolvedInstance[] => {
    collectTokens(node);
    if (node.type !== "INSTANCE") return (node.children ?? []).flatMap(visit);

    const setName = node.mainComponent?.componentSetName ?? node.mainComponent?.name ?? node.name;
    const msid = MSID.exec(node.mainComponent?.description ?? "")?.[1];
    let match: { entry: ComponentEntry; registry: string } | undefined;
    let via: ResolvedInstance["via"] = "component-name";
    const overrideId = overrides.get(setName);
    if (overrideId) {
      match = byId.get(overrideId);
      via = "override";
    } else if (msid) {
      match = byId.get(msid);
      via = "msid";
      if (!match) {
        diagnostics.push({ level: "error", code: "MSR101", at: node.id, message: `"${node.name}" carries msid:${msid}, which no active registry defines.`, hint: "Install the registry that owns this ID, or regenerate the kit's node mappings if the file was copied from another library." });
      }
    } else {
      match = byFigma.get(setName);
    }

    if (!match) {
      if (!msid) {
        diagnostics.push({ level: "error", code: "MSR101", at: node.id, message: `Instance "${node.name}" (component "${setName}") is not mapped to any registry component.`, hint: `Add a registry entry with figma.component "${setName}", add an override in your fork registry, or treat it as a new component and define its behavior first.` });
      }
      return (node.children ?? []).flatMap(visit);
    }

    const { entry, registry } = match;
    const props: Record<string, string | boolean> = {};
    const contract = entry.contract ? known[entry.contract] : undefined;
    for (const [figmaProp, raw] of Object.entries(node.componentProperties ?? {})) {
      const propName = figmaProp.split("#")[0]!;
      const mapping = entry.figma?.properties?.[propName];
      if (!mapping) {
        diagnostics.push({ level: "warning", code: "MSR104", at: node.id, message: `Figma property "${propName}" on "${node.name}" has no code mapping in ${entry.id}.`, hint: "Map it in the registry entry or remove it from the Figma component." });
        continue;
      }
      if (mapping.type === "variant") {
        const codeValue = mapping.values?.[String(raw.value)];
        const allowed = contract?.variants[mapping.prop] as readonly string[] | undefined;
        if (!codeValue || (allowed && !allowed.includes(codeValue))) {
          diagnostics.push({ level: "error", code: "MSR102", at: node.id, message: `${entry.id}: ${propName}=${String(raw.value)} has no valid "${mapping.prop}" value.`, hint: `Use one of: ${Object.keys(mapping.values ?? {}).join(", ")}. If this is a new variant, add it to the contract and styles first.` });
          continue;
        }
        if (codeValue !== (contract?.defaults as Record<string, string> | undefined)?.[mapping.prop]) props[mapping.prop] = codeValue;
      } else if (mapping.type === "boolean") {
        if (raw.value === true) props[mapping.prop] = true;
      } else {
        props[mapping.prop] = String(raw.value);
      }
    }

    const { statement, name } = importFor(entry, options.framework);
    if (!statement && !name) {
      const status = entry.adapters[options.framework]?.status ?? "unavailable";
      diagnostics.push({ level: "error", code: "MSR103", at: node.id, message: `${entry.id} has no ${options.framework} adapter (${status}).`, hint: `Choose a supported framework (${Object.entries(entry.adapters).filter(([, a]) => a && a.status !== "unavailable").map(([k]) => k).join(", ") || "none"}), or implement the adapter.` });
    }

    const children = (node.children ?? []).flatMap(visit);
    const label = props.label ?? props.children;
    const attrs = Object.entries(props).filter(([k]) => k !== "label" && k !== "children").map(([k, v]) => (v === true ? ` ${k}` : ` ${k}=${jsxValue(v)}`)).join("");
    const inner = label ? String(label) : children.length ? "…" : null;
    const snippet = name ? (inner ? `<${name}${attrs}>${inner}</${name}>` : `<${name}${attrs} />`) : null;

    return [{ nodeId: node.id, nodeName: node.name, id: entry.id, via, registry, importStatement: statement, exportName: name, props, snippet, children }];
  };

  const resolved = visit(fixture.node);
  return { framework: options.framework, root: fixture.node.name, resolved, tokens, diagnostics };
}

/** Flattens resolved instances (depth-first). */
export function flattenResolved(list: ResolvedInstance[]): ResolvedInstance[] {
  return list.flatMap((r) => [r, ...flattenResolved(r.children)]);
}

/** Human-readable report, used by the CLI and the docs walkthrough. */
export function formatReport(report: ResolveReport): string {
  const lines: string[] = [`Resolved "${report.root}" for ${report.framework}`];
  const tree = (list: ResolvedInstance[], depth: number) => {
    for (const r of list) {
      lines.push(`${"  ".repeat(depth + 1)}✔ ${r.nodeName} → ${r.id} (${r.via}, ${r.registry})${r.snippet ? `  ${r.snippet}` : ""}`);
      tree(r.children, depth + 1);
    }
  };
  tree(report.resolved, 0);
  const imports = [...new Set(flattenResolved(report.resolved).map((r) => r.importStatement).filter(Boolean))];
  if (imports.length) lines.push("", "Imports:", ...imports.map((i) => `  ${i}`));
  if (report.tokens.length) lines.push("", "Tokens:", ...report.tokens.map((t) => `  ${t.known ? "✔" : "⚠"} ${t.variable} → var(${t.token})`));
  if (report.diagnostics.length) {
    lines.push("", "Needs review:");
    for (const d of report.diagnostics) lines.push(`  ${d.level === "error" ? "✖" : "⚠"} ${d.code} [${d.at}] ${d.message}`, `      → ${d.hint ?? ""}`);
  }
  return lines.join("\n");
}
