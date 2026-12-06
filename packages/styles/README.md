# @mitena-ui/styles

Compiled, namespaced component CSS and themes for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui). Works on its own with plain HTML, Astro, React or anything else, and plugs into Tailwind CSS v4 with one import.

```sh
npm install @mitena-ui/styles
```

```css
@import "@mitena-ui/styles";            /* tokens + base + all components */
@import "@mitena-ui/styles/reset.css";  /* optional global reset */
```

```html
<body class="mi-root" data-mi-theme="light">
  <button class="mi-button" data-intent="primary">Save</button>
</body>
```

## Entry points

| Import | Contents |
|---|---|
| `@mitena-ui/styles` / `mitena.css` | Everything below except the reset |
| `tokens.css` | `--mi-*` custom properties for every brand and theme scope |
| `base.css` | Typography, focus ring and reduced-motion defaults for `.mi-root` |
| `components/<area>.css` | `button`, `forms`, `overlay`, `navigation`, `display`, `data`, `layout` |
| `reset.css` | Opt-in global reset |
| `tailwind.css` | Tailwind CSS v4 entry: components in `layer(components)`, plus the theme and variants below |
| `tailwind-theme.css` | `@theme` mapping (`bg-mi-surface`, `bg-mi-brand-600`, `text-mi-action`, `rounded-mi-control`, `font-mi-heading`) |
| `variants.css` | Custom variants: `mi-dark:`, `mi-light:`, `mi-rtl:`, `mi-open:`, `mi-selected:`, `mi-checked:`, `mi-invalid:`, `mi-disabled:`, `mi-busy:` … |

## Styling contract

Everything public is documented and tested:

- **Classes**: `.mi-<component>` root classes.
- **Variants**: `data-intent`, `data-size`, `data-tone`, `data-variant`, `data-placement`, … The values come from `@mitena-ui/core` contracts, and a test fails if a contract value has no styles.
- **Parts**: `[data-part="title"]`, `[data-part="footer"]`, …
- **Custom properties**: semantic roles (`--mi-surface`, `--mi-action`, `--mi-danger`, `--mi-focus-ring`, …) and component aliases (`--mi-button-radius`, `--mi-dialog-width`, …).
- **Cascade layers**: `mitena.reset, mitena.tokens, mitena.overrides, mitena.base, mitena.components, mitena.utilities`. Your own unlayered CSS always wins.

Private markup (anything not listed above, and `--_*` locals) can change in any release.

## With Tailwind CSS v4

```css
@import "tailwindcss";
@import "@mitena-ui/styles/tailwind.css";
```

Components are imported into Tailwind's `components` layer, so utilities override them. Tokens become theme utilities and the markup contract becomes variants:

```html
<div class="rounded-mi-surface bg-mi-surface-raised p-6 text-mi-text mi-dark:shadow-none">
  <button class="mi-button rounded-full mi-open:ring-2 mi-open:ring-mi-focus-ring" data-intent="primary" aria-expanded="false">Open</button>
</div>
```

The full guide, variant list and copy-paste blocks are at [afshinhaghighat.github.io/mitena-ui/tailwind](https://afshinhaghighat.github.io/mitena-ui/tailwind/).

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
