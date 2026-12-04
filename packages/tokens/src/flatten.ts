import type { FlatToken, TokenGroup, TokenLeaf, TokenType } from "./types.ts";

function isLeaf(node: unknown): node is TokenLeaf {
  return typeof node === "object" && node !== null && "$value" in node;
}

/** Flattens a nested token group into dot-path tokens, inheriting `$type`. */
export function flatten(group: TokenGroup, prefix = "", inheritedType?: TokenType): FlatToken[] {
  const out: FlatToken[] = [];
  const type = group.$type ?? inheritedType;
  for (const [key, node] of Object.entries(group)) {
    if (key.startsWith("$") || node === undefined || typeof node === "string") continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if (isLeaf(node)) {
      const token: FlatToken = { path, value: node.$value, type: node.$type ?? type };
      if (node.$description) token.description = node.$description;
      out.push(token);
    } else {
      out.push(...flatten(node as TokenGroup, path, type));
    }
  }
  return out;
}

const REF = /^\{([^{}]+)\}$/;

/** Returns the referenced path when a value is a `{path}` alias. */
export function referenceOf(value: string | number): string | null {
  if (typeof value !== "string") return null;
  const match = REF.exec(value.trim());
  return match ? match[1]! : null;
}

/** `color.ink.600` → `--ms-color-ink-600` */
export function cssVar(path: string): string {
  return `--ms-${path.replace(/\./g, "-")}`;
}
