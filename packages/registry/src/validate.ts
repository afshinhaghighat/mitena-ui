import { contracts, type VariantContract } from "@motifspan/core";
import { ADAPTERS, type ComponentEntry, type Diagnostic, type Registry } from "./types.ts";
import { isValidRange, parseVersion, satisfies } from "./semver.ts";

const ID = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
export const UPSTREAM_SCOPE = "motifspan";

export interface ValidateOptions {
  /** The upstream registry an extension builds on. */
  upstream?: Registry;
  /** Checks that example/story/docs paths exist (repo-relative). Skipped when omitted. */
  fileExists?: (path: string) => boolean;
  /** Variant contracts to validate Figma value mappings against. Defaults to `@motifspan/core`. */
  contracts?: Record<string, VariantContract>;
}

/**
 * Validates an upstream or extension registry offline. Every diagnostic has a
 * stable code and a hint saying how to fix it.
 */
export function validateRegistry(registry: Registry, options: ValidateOptions = {}): Diagnostic[] {
  const out: Diagnostic[] = [];
  const known = options.contracts ?? (contracts as unknown as Record<string, VariantContract>);
  const isExtension = Boolean(registry.extends);
  const upstreamIds = new Set(options.upstream?.components.map((c) => c.id) ?? []);

  if (!parseVersion(registry.version)) {
    out.push({ level: "error", code: "MSR011", at: registry.name, message: `Registry version "${registry.version}" is not semver.`, hint: "Use the package version, e.g. 0.1.0." });
  }

  if (registry.extends) {
    const { range, registry: upstreamName } = registry.extends;
    if (!isValidRange(range)) {
      out.push({ level: "error", code: "MSR004", at: registry.name, message: `Compatibility range "${range}" is not a valid semver range.`, hint: 'Use a range such as "^0.1.0" or ">=0.1.0 <0.3.0".' });
    } else if (options.upstream && !satisfies(options.upstream.version, range)) {
      out.push({
        level: "error",
        code: "MSR004",
        at: registry.name,
        message: `${registry.name} supports ${upstreamName}@${range}, but ${options.upstream.version} is installed.`,
        hint: `Install a ${upstreamName} version inside ${range}, or test the extension against ${options.upstream.version} and widen the range.`,
      });
    }
  }

  const seen = new Map<string, number>();
  registry.components.forEach((entry, index) => {
    if (seen.has(entry.id)) {
      out.push({ level: "error", code: "MSR001", at: entry.id, message: `Duplicate component ID "${entry.id}" (entries ${seen.get(entry.id)! + 1} and ${index + 1}).`, hint: "IDs must be unique. Rename one entry; never reuse an ID for a different component." });
    }
    seen.set(entry.id, index);
    if (upstreamIds.has(entry.id)) {
      out.push({ level: "error", code: "MSR001", at: entry.id, message: `"${entry.id}" is already defined by the upstream registry.`, hint: "Give the extension component its own scoped ID, or declare an override that maps a Figma component to your ID." });
    }
    checkEntry(entry, out, { isExtension, known, options, upstreamIds, ownIds: new Set(registry.components.map((c) => c.id)) });
  });

  // Two entries claiming the same Figma component make resolution ambiguous.
  const byFigma = new Map<string, string>();
  for (const entry of registry.components) {
    if (!entry.figma) continue;
    const other = byFigma.get(entry.figma.component);
    if (other) {
      out.push({ level: "error", code: "MSR010", at: entry.id, message: `Figma component "${entry.figma.component}" is mapped by both "${other}" and "${entry.id}".`, hint: "Keep one mapping, or rename the Figma component set so each maps to exactly one ID." });
    }
    byFigma.set(entry.figma.component, entry.id);
  }

  const allIds = new Set([...upstreamIds, ...registry.components.map((c) => c.id)]);
  const overridden = new Set<string>();
  for (const o of registry.overrides ?? []) {
    if (!allIds.has(o.id)) {
      out.push({ level: "error", code: "MSR009", at: o.id, message: `Override for Figma component "${o.figmaComponent}" points to unknown ID "${o.id}".`, hint: "Register the component first, or fix the ID in the override." });
    }
    if (overridden.has(o.figmaComponent)) {
      out.push({ level: "error", code: "MSR009", at: o.figmaComponent, message: `Figma component "${o.figmaComponent}" has more than one override.`, hint: "Keep exactly one override per Figma component." });
    }
    overridden.add(o.figmaComponent);
  }
  return out;
}

function checkEntry(
  entry: ComponentEntry,
  out: Diagnostic[],
  ctx: { isExtension: boolean; known: Record<string, VariantContract>; options: ValidateOptions; upstreamIds: Set<string>; ownIds: Set<string> },
) {
  const at = entry.id;
  if (!ID.test(entry.id)) {
    out.push({ level: "error", code: "MSR007", at, message: `ID "${entry.id}" must look like "scope/kebab-name".`, hint: 'Use lowercase letters, digits and dashes, e.g. "acme/order-summary".' });
  }
  if (ctx.isExtension && entry.id.startsWith(`${UPSTREAM_SCOPE}/`)) {
    out.push({ level: "error", code: "MSR008", at, message: `Extension component "${entry.id}" uses the upstream "${UPSTREAM_SCOPE}/" scope.`, hint: "Use your own scope (e.g. acme/…) so upstream releases can never collide with your components." });
  }

  for (const dep of entry.dependencies ?? []) {
    if (!ctx.ownIds.has(dep) && !ctx.upstreamIds.has(dep)) {
      out.push({ level: "error", code: "MSR002", at, message: `"${entry.id}" depends on unknown component "${dep}".`, hint: ctx.isExtension ? "Check the ID, and that the installed upstream registry version includes it." : "Register the dependency or remove it." });
    }
  }

  for (const [name, adapter] of Object.entries(entry.adapters)) {
    if (!(ADAPTERS as readonly string[]).includes(name)) {
      out.push({ level: "error", code: "MSR005", at, message: `Unknown adapter "${name}".`, hint: `Supported adapters: ${ADAPTERS.join(", ")}.` });
      continue;
    }
    if (!adapter) continue;
    if (adapter.status !== "unavailable" && (!adapter.package || !adapter.export)) {
      out.push({ level: "error", code: "MSR005", at, message: `Adapter "${name}" is ${adapter.status} but has no package/export.`, hint: 'Add "package" and "export", or mark the adapter "unavailable".' });
    }
    if (adapter.status !== "unavailable" && !adapter.example) {
      out.push({ level: "warning", code: "MSR006", at, message: `Adapter "${name}" has no example.`, hint: "Add a runnable example so the docs framework switch can show it." });
    }
    if (adapter.example && ctx.options.fileExists && !ctx.options.fileExists(adapter.example)) {
      out.push({ level: "error", code: "MSR006", at, message: `Example "${adapter.example}" for adapter "${name}" does not exist.`, hint: "Fix the path or add the example file." });
    }
  }
  for (const key of ["story", "fixture", "docs"] as const) {
    const path = entry[key];
    if (path && ctx.options.fileExists && !ctx.options.fileExists(path)) {
      out.push({ level: "error", code: "MSR006", at, message: `${key} "${path}" does not exist.`, hint: "Fix the path or add the file." });
    }
  }

  if (entry.figma?.properties) {
    const contract = entry.contract ? ctx.known[entry.contract] : undefined;
    if (entry.contract && !contract) {
      out.push({ level: "error", code: "MSR003", at, message: `Unknown variant contract "${entry.contract}".`, hint: `Known contracts: ${Object.keys(ctx.known).join(", ")}.` });
    }
    for (const [figmaProp, mapping] of Object.entries(entry.figma.properties)) {
      if (mapping.type !== "variant" || !contract) continue;
      const allowed = contract.variants[mapping.prop] as readonly string[] | undefined;
      if (!allowed) {
        out.push({ level: "error", code: "MSR003", at, message: `Figma property "${figmaProp}" maps to "${mapping.prop}", which ${contract.id} does not define.`, hint: `Map it to one of: ${Object.keys(contract.variants).join(", ")}.` });
        continue;
      }
      for (const [figmaValue, codeValue] of Object.entries(mapping.values ?? {})) {
        if (!allowed.includes(codeValue)) {
          out.push({ level: "error", code: "MSR003", at, message: `${figmaProp}=${figmaValue} maps to ${mapping.prop}="${codeValue}", which is not a valid value.`, hint: `Valid ${mapping.prop} values: ${allowed.join(", ")}.` });
        }
      }
      const mapped = new Set(Object.values(mapping.values ?? {}));
      const unmapped = allowed.filter((v) => !mapped.has(v));
      if (unmapped.length) {
        out.push({ level: "warning", code: "MSR012", at, message: `${mapping.prop} values ${unmapped.join(", ")} have no Figma variant.`, hint: `Add them to the "${figmaProp}" property in the design kit, or document why they are code-only.` });
      }
    }
  }
}

export function hasErrors(diagnostics: Diagnostic[]): boolean {
  return diagnostics.some((d) => d.level === "error");
}

export function formatDiagnostic(d: Diagnostic): string {
  return `${d.level === "error" ? "✖" : "⚠"} ${d.code}${d.at ? ` [${d.at}]` : ""} ${d.message}${d.hint ? `\n    → ${d.hint}` : ""}`;
}
