# @mitena-ui/tokens

Validated design tokens for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui).

Tokens are stored in the [W3C Design Tokens](https://www.designtokens.org/) (DTCG) format in three tiers. Components only read tier 3, and tier 3 only points down, so you can change anything from one brand color to the padding of a single button by overriding one token.

| Tier | File | Example |
|---|---|---|
| 1 · Primitives | `src/sources/primitives.json` | `color.azure.600`, `space.4`, `radius.md`, `border-width.1`, `leading.tight` |
| 2 · Brand ramps + shared roles | `src/sources/brands/*.json` | `brand.600 → color.azure.600`, `radius-control → radius.sm` |
| 2 · Semantic colors (per theme) | `src/sources/themes/{light,dark}.json` | `action → brand.600`, `surface → neutral.25` |
| 2 · System roles | `src/sources/system.json` | `control.height-md → space.10`, `shadow.lg`, `border-width.control`, `focus.width` |
| 3 · Component tokens | `src/sources/components.json` | `button.padding-x-md → control.padding-x-md`, `card.shadow → shadow.xs` |

There are 208 component tokens across 22 components (buttons, inputs, fields, checkboxes, switches, segmented controls, cards, dialogs, popovers, menus, tooltips, toasts, badges, callouts, tabs, accordions, tables, avatars, progress, pagination and navigation): padding, gaps, font size and weight, line height, letter spacing, radius, border width, shadow, heights and colors. References can sit inside expressions, such as `calc({menu.radius} - 2px)` or `0 1px 2px {shadow-color}`.

The build validates types, references, cycles, matching keys across themes and brands, and WCAG 2.2 contrast for every pair that components actually render (body text, button labels, badges, links, focus ring, form control boundary). A failing pair fails the build.

## Install

```sh
npm install @mitena-ui/tokens
```

```css
@import "@mitena-ui/tokens/tokens.css";
```

Most apps import `@mitena-ui/styles`, which already includes the tokens.

## Scopes

```html
<html data-mi-theme="light">          <!-- light, dark or auto (follows the OS) -->
  <section data-mi-theme="dark">…</section>
  <section data-mi-brand="pomegranate" data-mi-theme="light">…</section>
</html>
```

Every scope element re-declares the semantic roles, so nested themes and brands resolve correctly, and a native `<dialog>` opened inside a scope keeps its palette and direction.

System roles (`--mi-control-height-md`, `--mi-shadow-md`, …) feed the component tokens. To change one for a single section, put `data-mi-tokens` on that element so the dependent tokens re-resolve there:

```html
<section class="checkout" data-mi-tokens style="--mi-control-height-md: 48px">…</section>
```

## Overrides

The theme editor exports a versioned JSON override. Turn it into CSS with the CLI or the API:

```sh
npx mitena-tokens override acme.theme.json --selector ":root" --out acme.css
```

```ts
import { buildOverrideCss } from "@mitena-ui/tokens";

const css = buildOverrideCss({
  mitena: "0.2",
  name: "acme",
  ramps: { brand: "#2d6a4f" },             // a seed generates an 11-step OKLCH ramp
  shared: { "radius-control": "999px" },   // brand-wide roles
  light: { surface: "#fbfdfb" },           // semantic roles per theme
  system: { "control.height-md": "44px" }, // density, borders, shadows (format 0.2)
  components: { "button.radius": "4px" },  // component-specific changes, kept apart
});
```

Override CSS lives in the `mitena.overrides` cascade layer, after `mitena.tokens`, so it wins without specificity tricks.

## Figma and Tokens Studio

Import design tokens straight from your design file. Figma's native **Export variables** (DTCG, one file per mode), Tokens Studio JSON (single or multi-set) and any DTCG 2025.10 file work. Names are matched whatever their separators, case or tier prefixes, so `Components/Button/paddingXMd`, `button.padding-x-md` and `--mi-button-padding-x-md` all land on the same token.

```sh
npx mitena-tokens import Light.tokens.json Dark.tokens.json --name acme --out acme.theme.json --css acme.css
```

```ts
import { importTokens, buildOverrideCss, sources } from "@mitena-ui/tokens";

const { override, report } = importTokens(figmaJson, sources, { name: "acme" });
report.unmapped; // tokens that matched nothing, with suggestions
const css = buildOverrideCss(override);
```

Export Mitena's tokens to start a design file from them:

```sh
npx mitena-tokens export --format dtcg --theme light > mitena.light.tokens.json
npx mitena-tokens export --format tokens-studio > mitena.tokens-studio.json
```

## Tailwind CSS v4

`@mitena-ui/styles/tailwind.css` exposes every scale, semantic role, system role and component token as a Tailwind theme variable (`rounded-mi-button`, `px-mi-button-padding-x-md`, `shadow-mi-card`, `bg-mi-action`). The opt-in `@mitena-ui/styles/tailwind-base.css` goes the other way: your Tailwind `@theme` (spacing unit, radii, type scale, fonts, colors) becomes the base Mitena UI is built on. Generate a variant for other color families with:

```sh
npx mitena-tokens tailwind-base --brand indigo --accent rose --neutral zinc > tailwind-base.css
```

## API

| Export | Purpose |
|---|---|
| `sources` | The committed token sources |
| `validateTokens(sources)` | Diagnostics with stable codes (`MIT001`–`MIT005`) |
| `resolvedTheme(sources, brand, theme)` | Flat `{ role: value }` map |
| `buildCss(sources)` | The `tokens.css` output |
| `buildOverrideCss(override, { selector })` | CSS for a theme override (format 0.1 or 0.2) |
| `importTokens(input, sources, options)` | Figma / Tokens Studio / DTCG JSON → theme override + report |
| `exportTokens(sources, { format, theme, brand })` | Mitena tiers → DTCG or Tokens Studio JSON |
| `buildTailwindThemeCss(sources)` / `tailwindThemeEntries(sources)` | Tailwind v4 `@theme` for every token, and the utility each one gets |
| `buildTailwindBaseCss(sources, options)` | CSS that puts a Tailwind theme underneath Mitena's primitives |
| `checkContrast(resolved)` | Contrast results for the tested pairs |
| `contrastRatio`, `generateRamp`, `hexToOklch`, `oklchToHex` | Color helpers |

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
