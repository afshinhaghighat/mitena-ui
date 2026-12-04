# Motifspan design kit

Everything needed to build, check and connect the Motifspan Figma kit, generated from the same token sources and registry as the code. Nothing in this folder needs a Figma account to generate or test.

| Path | What it is |
| --- | --- |
| `kit.manifest.json` | The kit's contents: pages, conventions, variable collections, text styles, and every mapped component set with its variant options, code props, states and behavior notes |
| `variables/figma-variables.json` | All tokens as Figma variables: collections, modes, aliases, scopes and `var(--ms-*)` code syntax, in the Variables REST format |
| `plugin/` | A small Figma plugin that creates or updates those variables inside any Figma file, on any plan, then builds the Button and Dialog component sets bound to them |
| `code-connect/` | Code Connect templates for the React components, with property mappings taken from the registry |

Regenerate after any token or registry change:

```sh
pnpm build
node scripts/design-kit.ts          # write
node scripts/design-kit.ts --check  # CI: fail when this folder is stale
node --test scripts/figma-kit/plugin.test.mjs  # runs the plugin against a fake Figma API
```

## Variables

Four collections mirror the token layers, so a Figma file themes exactly like the code:

| Collection | Modes | Contents |
| --- | --- | --- |
| Motifspan · Primitives | Value | Raw palette (hidden from pickers), spacing, radii, type sizes and weights |
| Motifspan · Brand | Motif, Pomegranate | Brand, accent and neutral ramps (hidden) plus shared roles such as fonts and control radius |
| Motifspan · Theme | Light, Dark | Semantic roles: surfaces, text, borders, actions, status colors |
| Motifspan · Components | Value | Component aliases such as `ms/button/radius` |

Variable names follow the CSS variables: `ms/surface-raised` is `--ms-surface-raised`, and Dev Mode shows `var(--ms-surface-raised)`. Switching a frame's Brand or Theme mode is the same as setting `data-ms-brand` or `data-ms-theme` in code. Easing curves and the fluid dialog width have no Figma variable type; they are listed under `skipped` in the payload.

### Import with the plugin (any plan)

1. In the Figma desktop app, open the kit file and choose **Plugins → Development → Import plugin from manifest…**.
2. Select `design-kit/plugin/manifest.json`.
3. Run **Motifspan kit**. It creates the collections the first time and updates values by name after that. Then it builds the components described below.

### Components the plugin builds

On a **Components** page, the plugin creates two component sets whose variants, properties and descriptions come straight from the registry:

| Set | Variants | Properties | Description |
| --- | --- | --- | --- |
| Button | Intent (Primary, Secondary, Ghost, Danger) × Size (Small, Medium, Large) | Label (text), Loading (boolean), Disabled (boolean) | `msid:motifspan/button` |
| Dialog | Size (Small, Medium, Large) × Placement (Center, End, Start) | Title, Description (text) | `msid:motifspan/dialog` |

Every fill, stroke, radius, gap, padding and height is bound to an `ms/*` variable, so switching a frame's Brand or Theme mode restyles them like `data-ms-brand` and `data-ms-theme` do in code. Dialog footers use real Button instances. Behavior notes sit next to each set as text. Running the plugin again replaces only these two sets, matched by their `msid`, so hand-built components elsewhere in the file are left alone. Fonts fall back to Inter when DM Sans or Playfair Display is not installed.

### Import with the REST API

On plans with the Variables REST API, a token with `file_variables:write` can push the payload to a fresh file:

```sh
FIGMA_TOKEN=... FIGMA_FILE_KEY=... node scripts/figma-push-variables.ts
```

This is deliberately a manual step. CI only checks that the payload is current.

## Building the kit file

Follow `kit.manifest.json`:

1. Create the pages it lists, from Cover to Release notes.
2. Import the variables, then create the text styles it lists, bound to the `ms/font-*` and size variables.
3. Run the plugin to create Button and Dialog. For each other entry in `components`, build a component set with that exact name and the listed variant options. Put the `description` value (for example `msid:motifspan/button`) in the main component's description. Use Auto Layout with `ms/*` variables for every gap, padding, radius, fill and stroke.
4. Add the behavior notes as annotations next to each set, since a mockup cannot show focus, loading or error behavior.

Then link the file to the code:

1. Put the file key and each component's node ID in `packages/registry/src/data/figma-links.json`.
2. Run `node scripts/design-kit.ts` again. The Code Connect templates now carry real URLs instead of placeholders.
3. Publish them with `npx figma connect publish` from `design-kit/code-connect` (needs a Figma plan with Code Connect and a token).

A copied kit keeps every `msid`, so the resolver still maps its instances. Only the links file changes per copy.

## Checking a design without Figma

The registry resolver reads recorded design context and reports what maps to code and what does not. See [Figma kit and MCP](https://afshinhaghighat.github.io/motifspan-ui/figma/) for the walkthrough and diagnostics.
