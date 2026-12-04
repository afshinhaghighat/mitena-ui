# @motifspan/styles

Compiled, namespaced component CSS and themes for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui). Works on its own with plain HTML, Astro, React or anything else, and plugs into Tailwind CSS v4 with one import.

```sh
npm install @motifspan/styles
```

```css
@import "@motifspan/styles";            /* tokens + base + all components */
@import "@motifspan/styles/reset.css";  /* optional global reset */
```

```html
<body class="ms-root" data-ms-theme="light">
  <button class="ms-button" data-intent="primary">Save</button>
</body>
```

## Entry points

| Import | Contents |
|---|---|
| `@motifspan/styles` / `motifspan.css` | Everything below except the reset |
| `tokens.css` | `--ms-*` custom properties for every brand and theme scope |
| `base.css` | Typography, focus ring and reduced-motion defaults for `.ms-root` |
| `components/<area>.css` | `button`, `forms`, `overlay`, `navigation`, `display`, `data`, `layout` |
| `reset.css` | Opt-in global reset |
| `tailwind.css` | Tailwind CSS v4 entry: components in `layer(components)`, plus the theme and variants below |
| `tailwind-theme.css` | `@theme` mapping (`bg-ms-surface`, `bg-ms-brand-600`, `text-ms-action`, `rounded-ms-control`, `font-ms-heading`) |
| `variants.css` | Custom variants: `ms-dark:`, `ms-light:`, `ms-rtl:`, `ms-open:`, `ms-selected:`, `ms-checked:`, `ms-invalid:`, `ms-disabled:`, `ms-busy:` … |

## Styling contract

Everything public is documented and tested:

- **Classes**: `.ms-<component>` root classes.
- **Variants**: `data-intent`, `data-size`, `data-tone`, `data-variant`, `data-placement`, … The values come from `@motifspan/core` contracts, and a test fails if a contract value has no styles.
- **Parts**: `[data-part="title"]`, `[data-part="footer"]`, …
- **Custom properties**: semantic roles (`--ms-surface`, `--ms-action`, `--ms-danger`, `--ms-focus-ring`, …) and component aliases (`--ms-button-radius`, `--ms-dialog-width`, …).
- **Cascade layers**: `motifspan.reset, motifspan.tokens, motifspan.overrides, motifspan.base, motifspan.components, motifspan.utilities`. Your own unlayered CSS always wins.

Private markup (anything not listed above, and `--_*` locals) can change in any release.

## With Tailwind CSS v4

```css
@import "tailwindcss";
@import "@motifspan/styles/tailwind.css";
```

Components are imported into Tailwind's `components` layer, so utilities override them. Tokens become theme utilities and the markup contract becomes variants:

```html
<div class="rounded-ms-surface bg-ms-surface-raised p-6 text-ms-text ms-dark:shadow-none">
  <button class="ms-button rounded-full ms-open:ring-2 ms-open:ring-ms-focus-ring" data-intent="primary" aria-expanded="false">Open</button>
</div>
```

The full guide, variant list and copy-paste blocks are at [afshinhaghighat.github.io/motifspan-ui/tailwind](https://afshinhaghighat.github.io/motifspan-ui/tailwind/).

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
