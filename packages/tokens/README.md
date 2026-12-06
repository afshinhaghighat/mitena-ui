# @mitena-ui/tokens

Validated design tokens for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui).

Tokens are stored in the [W3C Design Tokens](https://www.designtokens.org/) format in three layers:

| Layer | File | Example |
|---|---|---|
| Primitives | `src/sources/primitives.json` | `color.ink.600`, `space.4`, `radius.md` |
| Brand ramps + shared roles | `src/sources/brands/*.json` | `brand.600 → color.ink.600`, `radius-control → radius.sm` |
| Semantic roles (per theme) | `src/sources/themes/{light,dark}.json` | `action → brand.600`, `surface → neutral.25` |
| Component aliases | `src/sources/components.json` | `button.radius → radius-control` |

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

## Overrides

The theme editor exports a versioned JSON override. Turn it into CSS with the CLI or the API:

```sh
npx mitena-tokens override acme.theme.json --selector ":root" --out acme.css
```

```ts
import { buildOverrideCss } from "@mitena-ui/tokens";

const css = buildOverrideCss({
  mitena: "0.1",
  name: "acme",
  ramps: { brand: "#2d6a4f" },             // a seed generates an 11-step OKLCH ramp
  shared: { "radius-control": "999px" },   // brand-wide roles
  light: { surface: "#fbfdfb" },           // semantic roles per theme
  components: { "button.radius": "4px" },  // component-specific changes, kept apart
});
```

Override CSS lives in the `mitena.overrides` cascade layer, after `mitena.tokens`, so it wins without specificity tricks.

## API

| Export | Purpose |
|---|---|
| `sources` | The committed token sources |
| `validateTokens(sources)` | Diagnostics with stable codes (`MIT001`–`MIT005`) |
| `resolvedTheme(sources, brand, theme)` | Flat `{ role: value }` map |
| `buildCss(sources)` | The `tokens.css` output |
| `buildOverrideCss(override, { selector })` | CSS for a theme override |
| `checkContrast(resolved)` | Contrast results for the tested pairs |
| `contrastRatio`, `generateRamp`, `hexToOklch`, `oklchToHex` | Color helpers |

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
