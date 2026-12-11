/**
 * Generates the offline design-kit files from the token sources and the
 * registry, so the Figma kit can never drift from the released code:
 *
 *   design-kit/variables/figma-variables.json  Figma Variables REST payload
 *   design-kit/kit.manifest.json               Pages, components, variants, text styles
 *   design-kit/code-connect/                   Code Connect templates for React
 *   design-kit/plugin/                         Figma plugin that imports the variables and builds the
 *                                              Button and Dialog component sets (any plan)
 *
 * Usage: node scripts/design-kit.ts [--check]
 * --check fails when the committed files are out of date (used in CI).
 * Nothing here talks to Figma. Pushing variables is a separate, manually
 * authorized step: scripts/figma-push-variables.ts.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { flatten, referenceOf, cssVar, sources, type FlatToken } from "@mitena-ui/tokens";
import { figmaLinks, generateCodeConnect, registry } from "@mitena-ui/registry";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(repo, "design-kit");
const check = process.argv.includes("--check");

// ---------------------------------------------------------------- variables

type ResolvedType = "COLOR" | "FLOAT" | "STRING";
type Scope = string;
interface Rgba { r: number; g: number; b: number; a: number }
type ModeValue = Rgba | number | string | { type: "VARIABLE_ALIAS"; id: string };

interface Variable {
  action: "CREATE";
  id: string;
  name: string;
  variableCollectionId: string;
  resolvedType: ResolvedType;
  scopes: Scope[];
  codeSyntax: { WEB: string };
  description?: string;
}

const collections = [
  { id: "col:primitives", name: "Mitena UI · Primitives", modes: ["Value"] },
  { id: "col:brand", name: "Mitena UI · Brand", modes: Object.keys(sources.brands).map((b) => b[0]!.toUpperCase() + b.slice(1)) },
  { id: "col:theme", name: "Mitena UI · Theme", modes: ["Light", "Dark"] },
  { id: "col:system", name: "Mitena UI · System", modes: ["Value"] },
  { id: "col:components", name: "Mitena UI · Components", modes: ["Value"] },
] as const;
const modeId = (collection: string, mode: string) => `${collection.replace("col:", "mode:")}:${mode.toLowerCase()}`;

const variables: Variable[] = [];
const values: { variableId: string; modeId: string; value: ModeValue }[] = [];
const skipped: { token: string; reason: string }[] = [];
/** Token reference path (as written in the sources, e.g. `neutral.25`) → variable id. */
const byRef = new Map<string, string>();

function hexToRgba(hex: string): Rgba {
  const h = hex.replace("#", "");
  const full = h.length <= 4 ? [...h].map((c) => c + c).join("") : h;
  const n = (i: number) => Math.round((parseInt(full.slice(i, i + 2), 16) / 255) * 1000) / 1000;
  return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? n(6) : 1 };
}

function typeFor(token: FlatToken): ResolvedType | null {
  if (token.type === "color") return "COLOR";
  if (token.type === "fontFamily") return "STRING";
  if (token.type === "dimension" || token.type === "fontWeight" || token.type === "number" || token.type === "duration") return "FLOAT";
  return null;
}

function scopesFor(layer: string, path: string, type: ResolvedType): Scope[] {
  if (layer === "primitives" && type === "COLOR") return []; // raw palette: hidden from pickers
  if (layer === "ramps") return []; // bind semantic roles, not ramps
  if (path.startsWith("duration")) return [];
  if (type === "COLOR") {
    if (/^text|link/.test(path)) return ["TEXT_FILL"];
    if (/border|focus-ring/.test(path)) return ["STROKE_COLOR"];
    return ["FRAME_FILL", "SHAPE_FILL", "STROKE_COLOR", "EFFECT_COLOR"];
  }
  if (type === "STRING") return ["FONT_FAMILY"];
  if (/weight/.test(path)) return ["FONT_WEIGHT"];
  if (/font\.size/.test(path)) return ["FONT_SIZE"];
  if (/radius/.test(path)) return ["CORNER_RADIUS"];
  if (/height|width/.test(path)) return ["WIDTH_HEIGHT"];
  if (/space|padding/.test(path)) return ["GAP", "WIDTH_HEIGHT"];
  return ["ALL_SCOPES"];
}

/** A literal token value as a Figma mode value, or null when Figma has no equivalent. */
function literal(value: string | number, type: ResolvedType): ModeValue | null {
  if (type === "COLOR") return typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value) ? hexToRgba(value) : null;
  if (type === "STRING") return String(value).split(",")[0]!.trim().replace(/^["']|["']$/g, "");
  if (typeof value === "number") return value;
  const m = /^(-?[\d.]+)(px|rem|ms)?$/.exec(value.trim());
  if (!m) return null;
  return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
}

/** Declares a variable once (first sighting decides its type and scopes). */
function declare(collection: string, layer: string, ref: string, token: FlatToken): string | null {
  const existing = byRef.get(ref);
  if (existing) return existing;
  const type = typeFor(token);
  if (!type) {
    skipped.push({ token: cssVar(ref), reason: `${token.type} has no Figma variable type` });
    return null;
  }
  const id = `var:${ref}`;
  const v: Variable = {
    action: "CREATE",
    id,
    name: `ms/${ref.replace(/\./g, "/")}`,
    variableCollectionId: collection,
    resolvedType: type,
    scopes: scopesFor(layer, ref, type),
    codeSyntax: { WEB: `var(${cssVar(ref)})` },
  };
  if (token.description) v.description = token.description;
  variables.push(v);
  byRef.set(ref, id);
  return id;
}

function assign(variableId: string, mode: string, token: FlatToken, type: ResolvedType) {
  const ref = referenceOf(token.value);
  if (ref) {
    const target = byRef.get(ref);
    if (!target) {
      // The referenced token has no Figma type (a shadow, an expression): skip this alias too.
      if (skipped.some((s) => s.token === cssVar(ref))) {
        skipped.push({ token: cssVar(variableId.replace("var:", "")), reason: `aliases ${cssVar(ref)}, which has no Figma variable` });
        variables.splice(variables.findIndex((v) => v.id === variableId), 1);
        byRef.delete(variableId.replace("var:", ""));
        return;
      }
      throw new Error(`${variableId} references {${ref}}, which has no variable yet`);
    }
    values.push({ variableId, modeId: mode, value: { type: "VARIABLE_ALIAS", id: target } });
    return;
  }
  const value = literal(token.value, type);
  if (value === null) {
    skipped.push({ token: variableId.replace("var:", "--mi-").replace(/\./g, "-"), reason: `value "${token.value}" cannot be expressed as a Figma ${type}` });
    variables.splice(variables.findIndex((v) => v.id === variableId), 1);
    byRef.delete(variableId.replace("var:", ""));
    return;
  }
  values.push({ variableId, modeId: mode, value });
}

function addLayer(collection: string, layer: string, mode: string, tokens: FlatToken[], prefix = "") {
  for (const token of tokens) {
    const ref = prefix + token.path;
    const id = declare(collection, layer, ref, token);
    if (!id) continue;
    assign(id, modeId(collection, mode), token, variables.find((v) => v.id === id)?.resolvedType ?? "STRING");
  }
}

addLayer("col:primitives", "primitives", "Value", flatten(sources.primitives));
for (const [brand, source] of Object.entries(sources.brands)) {
  const mode = brand[0]!.toUpperCase() + brand.slice(1);
  for (const ramp of ["brand", "accent", "neutral"] as const) addLayer("col:brand", "ramps", mode, flatten(source.ramps[ramp], "", "color"), `${ramp}.`);
  addLayer("col:brand", "shared", mode, flatten(source.shared));
}
addLayer("col:theme", "semantic", "Light", flatten(sources.themes.light));
addLayer("col:theme", "semantic", "Dark", flatten(sources.themes.dark));
addLayer("col:system", "system", "Value", flatten(sources.system));
addLayer("col:components", "components", "Value", flatten(sources.components));

const payload = {
  $comment: "Figma Variables REST payload (POST /v1/files/:file_key/variables). Generated by scripts/design-kit.ts from @mitena-ui/tokens; do not edit. Push it with scripts/figma-push-variables.ts.",
  tokensVersion: JSON.parse(readFileSync(join(repo, "packages/tokens/package.json"), "utf8")).version as string,
  variableCollections: collections.map((c) => ({ action: "CREATE", id: c.id, name: c.name, initialModeId: modeId(c.id, c.modes[0]!) })),
  variableModes: collections.flatMap((c) =>
    c.modes.map((m, i) => ({ action: i === 0 ? "UPDATE" : "CREATE", id: modeId(c.id, m), name: m, variableCollectionId: c.id })),
  ),
  variables,
  variableModeValues: values,
  skipped,
};

// ----------------------------------------------------------------- manifest

const sizes = Object.fromEntries(flatten(sources.primitives).filter((t) => t.path.startsWith("font.size")).map((t) => [t.path.split(".").pop()!, literal(t.value, "FLOAT") as number]));
const textStyles = [
  { name: "Display", family: "font-heading", size: sizes["4xl"], weight: "heading-weight", lineHeight: 1.05 },
  { name: "Heading/1", family: "font-heading", size: sizes["3xl"], weight: "heading-weight", lineHeight: 1.1 },
  { name: "Heading/2", family: "font-heading", size: sizes["2xl"], weight: "heading-weight", lineHeight: 1.2 },
  { name: "Heading/3", family: "font-heading", size: sizes["xl"], weight: "heading-weight", lineHeight: 1.25 },
  { name: "Body/Large", family: "font-body", size: sizes["lg"], weight: 400, lineHeight: 1.6 },
  { name: "Body/Default", family: "font-body", size: sizes["md"], weight: 400, lineHeight: 1.6 },
  { name: "Body/Small", family: "font-body", size: sizes["sm"], weight: 400, lineHeight: 1.5 },
  { name: "Label", family: "font-body", size: sizes["sm"], weight: 600, lineHeight: 1.4 },
  { name: "Caption", family: "font-body", size: sizes["xs"], weight: 400, lineHeight: 1.4 },
  { name: "Code", family: "font-mono", size: sizes["sm"], weight: 400, lineHeight: 1.5 },
];

const manifest = {
  $comment: "What the Mitena UI Figma kit contains, generated from the registry and tokens. Use it to build or audit a copy of the kit. Do not edit.",
  kit: "Mitena UI",
  version: registry.version,
  pages: [
    { name: "Cover", contents: "Kit version, links to docs, Storybook and the registry." },
    { name: "Foundations", contents: "Color roles per theme and brand, type scale, spacing, radii, elevation and focus." },
    { name: "Components", contents: "One section per component set below, with every variant and state." },
    { name: "Patterns", contents: "Forms with validation, empty states, data tables, navigation and overlays." },
    { name: "Examples", contents: "Dashboard and storefront screens built only from kit instances." },
    { name: "Release notes", contents: "Changes per kit version, matching the package changelog." },
  ],
  conventions: {
    stableId: "Put `miid:<id>` (for example `miid:mitena/button`) in each main component's description. IDs survive file duplication; node IDs do not.",
    variables: "Bind fills, strokes, radii, gaps and type to `ms/*` variables. Semantic roles live in the Theme collection; ramps and raw colors are hidden from pickers on purpose.",
    links: "File and node references live in packages/registry/src/data/figma-links.json. Regenerate it for a copied kit.",
  },
  variableCollections: collections.map((c) => ({ name: c.name, modes: c.modes, variables: variables.filter((v) => v.variableCollectionId === c.id).length })),
  textStyles: textStyles.map((s) => ({ ...s, family: `ms/${s.family}`, weight: typeof s.weight === "string" ? `ms/${s.weight}` : s.weight })),
  components: registry.components
    .filter((c) => c.figma)
    .map((c) => ({
      id: c.id,
      name: c.name,
      componentSet: c.figma!.component,
      description: `miid:${c.id}`,
      status: c.status,
      linked: Boolean(figmaLinks.fileKey && figmaLinks.nodes[c.id]),
      properties: Object.fromEntries(
        Object.entries(c.figma!.properties ?? {}).map(([name, p]) => [name, p.type === "variant" ? { type: "VARIANT", options: Object.keys(p.values ?? {}), codeProp: p.prop } : { type: p.type.toUpperCase(), codeProp: p.prop }]),
      ),
      states: c.states ?? [],
      behaviorNotes: c.figma!.behaviorNotes ?? [],
    })),
};

// ------------------------------------------------------------------- plugin

/** Variant options, text and boolean properties for the components the plugin builds, from the registry. */
function kitComponent(id: string, needs: { variants: string[]; text: string[]; booleans: string[] }) {
  const entry = registry.components.find((c) => c.id === id);
  if (!entry?.figma) throw new Error(`${id} has no Figma mapping in the registry`);
  const props = Object.entries(entry.figma.properties ?? {});
  const pick = (type: string, names: string[]) =>
    Object.fromEntries(
      names.map((name) => {
        const found = props.find(([n, p]) => n === name && p.type === type);
        if (!found) throw new Error(`${id} needs a ${type} property "${name}" for the Figma plugin`);
        return [name, type === "variant" ? { name, options: Object.keys(found[1].values ?? {}) } : name];
      }),
    );
  return {
    componentSet: entry.figma.component,
    description: `miid:${entry.id}`,
    variants: pick("variant", needs.variants),
    text: pick("text", needs.text),
    booleans: pick("boolean", needs.booleans),
    behaviorNotes: entry.figma.behaviorNotes ?? [],
  };
}
const kit = {
  button: kitComponent("mitena/button", { variants: ["Intent", "Size"], text: ["Label"], booleans: ["Loading", "Disabled"] }),
  dialog: kitComponent("mitena/dialog", { variants: ["Size", "Placement"], text: ["Title", "Description"], booleans: [] }),
};
const componentBuilder = readFileSync(join(repo, "scripts/figma-kit/components.cjs"), "utf8").replace(/\nif \(typeof module[^\n]*\n?$/, "\n");

/**
 * A dependency-free Figma plugin: run it once in an empty file to create or
 * update every variable, then build the Button and Dialog component sets.
 */
const pluginCode = `// Mitena UI kit builder. Generated by scripts/design-kit.ts; do not edit.
// Creates (or updates, matching by name) the Mitena collections, modes and variables,
// then builds the Button and Dialog component sets bound to those variables.
const PAYLOAD = ${JSON.stringify({ variableCollections: payload.variableCollections, variableModes: payload.variableModes, variables, variableModeValues: values })};
const KIT = ${JSON.stringify(kit)};

${componentBuilder}

(async () => {
  const existingCollections = await figma.variables.getLocalVariableCollectionsAsync();
  const existingVariables = await figma.variables.getLocalVariablesAsync();
  const collections = new Map();
  const modes = new Map();
  for (const c of PAYLOAD.variableCollections) {
    const collection = existingCollections.find((x) => x.name === c.name) || figma.variables.createVariableCollection(c.name);
    collections.set(c.id, collection);
    const wanted = PAYLOAD.variableModes.filter((m) => m.variableCollectionId === c.id);
    wanted.forEach((m, i) => {
      let mode = collection.modes.find((x) => x.name === m.name);
      if (!mode && i === 0 && collection.modes.length === 1) { collection.renameMode(collection.modes[0].modeId, m.name); mode = collection.modes[0]; }
      modes.set(m.id, mode ? mode.modeId : collection.addMode(m.name));
    });
  }
  const created = new Map();
  for (const v of PAYLOAD.variables) {
    const collection = collections.get(v.variableCollectionId);
    let variable = existingVariables.find((x) => x.name === v.name && x.variableCollectionId === collection.id);
    if (!variable) variable = figma.variables.createVariable(v.name, collection, v.resolvedType);
    variable.scopes = v.scopes;
    variable.setVariableCodeSyntax("WEB", v.codeSyntax.WEB);
    if (v.description) variable.description = v.description;
    created.set(v.id, variable);
  }
  for (const mv of PAYLOAD.variableModeValues) {
    const value = mv.value && mv.value.type === "VARIABLE_ALIAS" ? figma.variables.createVariableAlias(created.get(mv.value.id)) : mv.value;
    created.get(mv.variableId).setValueForMode(modes.get(mv.modeId), value);
  }
  const byName = new Map([...created.values()].map((variable) => [variable.name, variable]));
  const built = await buildComponents(figma, KIT, byName);
  figma.viewport.scrollAndZoomIntoView(figma.currentPage.children);
  figma.closePlugin("Mitena UI: " + created.size + " variables in " + collections.size + " collections, " + built.button + " Button and " + built.dialog + " Dialog variants are up to date.");
})().catch((error) => figma.closePlugin("Mitena UI kit failed: " + error.message));
`;
const pluginManifest = {
  name: "Mitena UI kit",
  id: "mitena-variables-local",
  api: "1.0.0",
  main: "code.js",
  editorType: ["figma"],
  documentAccess: "dynamic-page",
  networkAccess: { allowedDomains: ["none"] },
};

// -------------------------------------------------------------------- write

const files = new Map<string, string>();
files.set("variables/figma-variables.json", JSON.stringify(payload, null, 2) + "\n");
files.set("kit.manifest.json", JSON.stringify(manifest, null, 2) + "\n");
files.set("plugin/code.js", pluginCode);
files.set("plugin/manifest.json", JSON.stringify(pluginManifest, null, 2) + "\n");
for (const f of generateCodeConnect(registry, figmaLinks)) files.set(`code-connect/${f.path}`, f.contents);

const listGenerated = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true, recursive: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(outDir.length + 1)) : [];

if (check) {
  const stale = [...files].filter(([p, c]) => !existsSync(join(outDir, p)) || readFileSync(join(outDir, p), "utf8") !== c).map(([p]) => p);
  const extra = listGenerated(join(outDir, "code-connect")).filter((p) => !files.has(p));
  if (stale.length || extra.length) {
    console.error(`design-kit is out of date (${[...stale, ...extra].join(", ")}). Run: node scripts/design-kit.ts`);
    process.exit(1);
  }
  console.log(`design-kit is up to date: ${variables.length} variables, ${manifest.components.length} components.`);
} else {
  rmSync(join(outDir, "code-connect"), { recursive: true, force: true });
  for (const [path, contents] of files) {
    mkdirSync(dirname(join(outDir, path)), { recursive: true });
    writeFileSync(join(outDir, path), contents);
  }
  console.log(`Wrote ${files.size} files: ${variables.length} variables in ${collections.length} collections, ${manifest.components.length} components, ${skipped.length} tokens without a Figma equivalent.`);
}
