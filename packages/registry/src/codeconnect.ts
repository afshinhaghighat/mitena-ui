import type { ComponentEntry, FigmaLinks, Registry } from "./types.ts";

export interface CodeConnectFile {
  path: string;
  contents: string;
}

const PLACEHOLDER = "https://www.figma.com/design/REPLACE_FILE_KEY/Motifspan-UI?node-id=REPLACE_NODE_ID";

function nodeUrl(entry: ComponentEntry, links: FigmaLinks | undefined): { url: string; resolved: boolean } {
  const node = links?.nodes[entry.id];
  if (!links?.fileKey || !node) return { url: PLACEHOLDER, resolved: false };
  return { url: `https://www.figma.com/design/${links.fileKey}/Motifspan-UI?node-id=${node.nodeId.replace(":", "-")}`, resolved: true };
}

/**
 * Generates Code Connect template files (`*.figma.ts`) for React from the same
 * registry the docs use. Unresolved node links get a placeholder URL and a
 * comment, so `figma connect publish` fails loudly instead of linking the
 * wrong component. Publishing needs a Figma plan with Code Connect.
 */
export function generateCodeConnect(registry: Registry, links?: FigmaLinks): CodeConnectFile[] {
  const files: CodeConnectFile[] = [];
  for (const entry of registry.components) {
    const react = entry.adapters.react;
    if (!entry.figma?.properties || !react || react.status === "unavailable" || !react.export) continue;
    const { url, resolved } = nodeUrl(entry, links);
    const reads: string[] = [];
    const attrs: string[] = [];
    let childrenExpr: string | null = null;
    for (const [figmaProp, mapping] of Object.entries(entry.figma.properties)) {
      const v = mapping.prop.replace(/[^a-zA-Z0-9]/g, "_");
      if (mapping.type === "variant") {
        reads.push(`const ${v} = instance.getEnum(${JSON.stringify(figmaProp)}, ${JSON.stringify(mapping.values ?? {})});`);
        attrs.push(`\${figma.helpers.react.renderProp(${JSON.stringify(mapping.prop)}, ${v})}`);
      } else if (mapping.type === "boolean") {
        reads.push(`const ${v} = instance.getBoolean(${JSON.stringify(figmaProp)});`);
        attrs.push(`\${figma.helpers.react.renderProp(${JSON.stringify(mapping.prop)}, ${v})}`);
      } else if (mapping.type === "text") {
        reads.push(`const ${v} = instance.getString(${JSON.stringify(figmaProp)});`);
        if (mapping.prop === "children") childrenExpr = v;
        else attrs.push(`\${figma.helpers.react.renderProp(${JSON.stringify(mapping.prop)}, ${v})}`);
      }
    }
    const tag = react.export;
    const example = childrenExpr ? `<${tag}${attrs.join("")}>\${${childrenExpr}}</${tag}>` : `<${tag}${attrs.join("")} />`;
    const slug = entry.id.split("/")[1]!;
    files.push({
      path: `react/${slug}.figma.ts`,
      contents: [
        `// url=${url}`,
        `// source=packages/react/src/${tag}.tsx`,
        `// component=${tag}`,
        `// Generated from ${registry.name} (${entry.id}). Do not edit; run \`motifspan-registry codeconnect\`.`,
        ...(resolved ? [] : ["// UNRESOLVED: add this component's node to figma-links.json before publishing."]),
        `import figma from "figma";`,
        ``,
        `const instance = figma.selectedInstance;`,
        ...reads,
        ``,
        `export default {`,
        `  example: figma.code\`${example}\`,`,
        `  imports: [${JSON.stringify(`import { ${tag} } from "${react.importPath ?? react.package}"`)}],`,
        `  id: ${JSON.stringify(entry.id)},`,
        `  metadata: { nestable: true },`,
        `};`,
        ``,
      ].join("\n"),
    });
  }
  files.push({
    path: "figma.react.config.json",
    contents: JSON.stringify({ codeConnect: { include: ["react/**/*.figma.ts"], label: "React", language: "tsx" } }, null, 2) + "\n",
  });
  return files;
}
