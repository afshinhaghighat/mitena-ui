<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/docs/public/brand/logo-dark.svg" />
    <img src="apps/docs/public/brand/logo.svg" height="64" alt="Mitena UI" />
  </picture>
</h1>

<p align="center">
  A free, open-source alternative to Tailwind Plus.<br />
  Accessible components, UI blocks and templates for <strong>Tailwind CSS v4</strong>, <strong>React</strong>, <strong>Vue</strong>, <strong>Angular</strong>, <strong>Astro</strong> (with <strong>Alpine.js</strong> and <strong>HTMX</strong>) and <strong>plain HTML</strong>,<br />
  driven by layered design tokens and mirrored in a Figma kit.
</p>

<p align="center">
  <a href="https://github.com/afshinhaghighat/mitena-ui/actions/workflows/ci.yml"><img src="https://github.com/afshinhaghighat/mitena-ui/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/afshinhaghighat/mitena-ui/actions/workflows/pages.yml"><img src="https://github.com/afshinhaghighat/mitena-ui/actions/workflows/pages.yml/badge.svg" alt="Pages" /></a>
  <a href="https://github.com/afshinhaghighat/mitena-ui/releases"><img src="https://img.shields.io/github/v/release/afshinhaghighat/mitena-ui" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/afshinhaghighat/mitena-ui" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="https://afshinhaghighat.github.io/mitena-ui/"><strong>Docs and live demo</strong></a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/blocks/">UI blocks</a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/design-tokens/">Design tokens</a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/theme-editor/">Theme editor</a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/apps/dashboard/">Dashboard demo</a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/apps/storefront/">Storefront demo</a> ·
  <a href="https://afshinhaghighat.github.io/mitena-ui/storybook/">Storybook</a>
</p>

![Mitena UI docs: live React components next to an RTL, dark, pomegranate-branded preview](.github/assets/docs-home-bold.webp)

## What it is

Mitena UI is a free, open-source Tailwind CSS component library and design system: everything you'd buy a UI kit like Tailwind Plus for, with real behavior and an MIT license. It's built for people who make more than one kind of site. A freelancer can ship a client's marketing site in Astro and their admin portal in React, give both the same brand with one theme file, and reuse the same tokens, CSS and interaction rules later in plain HTML or another framework.

- **Tailwind CSS v4 in one line.** `@import "@mitena-ui/styles/tailwind.css"` adds every component in Tailwind's `components` layer (utilities always win), theme utilities such as `bg-mi-action` and `bg-mi-brand-600`, and variants such as `mi-dark:`, `mi-open:`, `mi-selected:` and `mi-rtl:`.
- **14 UI blocks** to copy and paste: heroes, pricing, testimonials, FAQ, footers, dashboards, tables, settings, sign-in, dialogs and shop sections. Each one follows your brand, dark mode and RTL.
- **Templates and plugins**: a React operations dashboard and an Astro storefront to start from, the Alpine.js plugin behind interactive Astro components, and tiny DOM controllers for plain HTML.
- **38 components** for forms, navigation, overlays, data display and layout, with the same names, variants and behavior in every adapter.
- **Theme every detail with tokens.** W3C design-token JSON in five tiers: primitives, brand ramps, semantic roles, system roles and over 200 component tokens. Padding, text size, radius, border width, shadow and height of every component are tokens you can import from Figma or Tokens Studio, and Tailwind utilities follow them. Light, dark and per-brand themes nest anywhere on the page.
- **Accessible by default.** Native elements, managed focus, shared keyboard models, RTL support and a token build that fails on low contrast. Tested with axe in Chromium, Firefox and WebKit.
- **Zero JavaScript where possible.** Static Astro pages ship no client code. Interactive Astro components hydrate with Alpine.js and HTMX, loaded once and only where they are used.
- **Design to code.** A versioned registry gives every component a stable ID. It maps Figma components to real imports, generates Code Connect files, and lets agents using the Figma MCP server build screens without guessing.
- **Built to be extended.** Teams add their own components in a separate package with their own registry and releases. A full example ships in [`examples/acme-extension`](examples/acme-extension).

## How it works

```
 tokens (DTCG JSON) ──► @mitena-ui/tokens ──► CSS variables  --mi-*   (light, dark, brands)
                                   │
                                   ▼
                         @mitena-ui/styles    one CSS file in cascade layers, data-* variant hooks
                                   │
     ┌──────────┬───────────┬──────┴─────┬────────────┬──────────┐
     ▼          ▼           ▼            ▼            ▼          ▼
   react       vue       angular       astro ◄─ alpine + htmx   dom (plain HTML)    (all @mitena-ui/*)
     └───── shared contracts, ids and keyboard logic (core) ─────┘

 @mitena-ui/registry  stable IDs ▸ imports per framework ▸ Figma mappings ▸ examples ▸ diagnostics
```

Every adapter renders the same markup contract: a stable class such as `.mi-button`, variants as `data-intent` and `data-size`, and named parts as `data-part`. Styling lives in `@mitena-ui/styles` and reads only CSS variables, so a theme override restyles React, Vue, Angular, Astro and HTML at once.

## Install

### With Tailwind CSS v4

```sh
npm i @mitena-ui/styles
```

```css
/* main.css */
@import "tailwindcss";

/* Mitena UI */
@import "@mitena-ui/styles/tailwind.css";
```

```html
<button class="mi-button rounded-full" data-intent="primary" data-mi-open="hello">Open</button>
<p class="mt-2 text-sm text-mi-text-muted mi-dark:opacity-80">Utilities follow the theme.</p>
```

Add `@mitena-ui/dom` (plain HTML, Astro) or an adapter below for behavior. The [Tailwind guide](https://afshinhaghighat.github.io/mitena-ui/tailwind/) lists every utility and variant, and the [UI blocks](https://afshinhaghighat.github.io/mitena-ui/blocks/) are ready to paste.

### By framework

Pick the adapter for your stack. Every setup also needs the stylesheet, with or without Tailwind.

```sh
# React
pnpm add @mitena-ui/react @mitena-ui/styles

# Vue 3 (forms, navigation and overlays; everything else as HTML classes)
pnpm add @mitena-ui/vue @mitena-ui/styles

# Angular (standalone, signal-based; same slice as Vue)
pnpm add @mitena-ui/angular @mitena-ui/styles

# Astro (Alpine.js and HTMX come with it; add @mitena-ui/react for React islands)
pnpm add @mitena-ui/astro @mitena-ui/styles

# Plain HTML with a bundler
pnpm add @mitena-ui/dom @mitena-ui/styles
```

> The packages are prepared for npm under the `@mitena-ui` scope; until they are published, install from a clone with `pnpm build` and `pnpm pack`. See [Releasing](RELEASING.md).

## Usage

**React**

```tsx
import "@mitena-ui/styles";
import { Button, Dialog, MitenaProvider, ThemeScope } from "@mitena-ui/react";

export function App() {
  return (
    <MitenaProvider locale="en">
      <ThemeScope root theme="auto" brand="mitena">
        <Dialog title="Invite a teammate" trigger={<Button>Invite</Button>}>
          They will get an email with a link to join.
        </Dialog>
      </ThemeScope>
    </MitenaProvider>
  );
}
```

**Vue**

```vue
<script setup lang="ts">
import "@mitena-ui/styles";
import { ref } from "vue";
import { Button, Dialog, Field, Input } from "@mitena-ui/vue";

const email = ref("");
</script>

<template>
  <Dialog title="Invite a teammate">
    <template #trigger="{ open }"><Button @click="open">Invite</Button></template>
    <Field label="Email"><Input v-model="email" type="email" /></Field>
  </Dialog>
</template>
```

**Angular**

```ts
import { Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiButton, MiDialog, MiField, MiInput } from "@mitena-ui/angular";

@Component({
  selector: "app-invite",
  imports: [FormsModule, MiButton, MiDialog, MiField, MiInput],
  template: `
    <button miButton (click)="invite.show()">Invite</button>
    <mi-dialog #invite title="Invite a teammate" [(open)]="open">
      <mi-field label="Email"><input miInput type="email" [(ngModel)]="email" /></mi-field>
    </mi-dialog>
  `,
})
export class Invite {
  open = signal(false);
  email = "";
}
```

**Astro** (static components render HTML only; interactive ones hydrate with Alpine.js and HTMX)

```astro
---
import "@mitena-ui/styles";
import { Badge, Button, Card, Dialog, Tabs } from "@mitena-ui/astro";
---
<Card>
  <Badge tone="success">Paid</Badge>
  <Button intent="primary" data-mi-open="track">Track order</Button>
</Card>

<Dialog id="track" title="Tracking">
  <!-- HTMX loads the latest status when the form is sent -->
  <form hx-get="/orders/1042/status" hx-target="#status"><button class="mi-button">Refresh</button></form>
  <p id="status"></p>
</Dialog>

<!-- Alpine reacts to component events with plain directives -->
<div x-data="{ tab: 'items' }" x-on:mi-change="tab = $event.detail.value">
  <Tabs label="Order" items={[{ value: "items", label: "Items" }, { value: "history", label: "History" }]}>
    <p slot="items">2 items</p>
    <div slot="history" hx-get="/orders/1042/history" hx-trigger="intersect once">Loading…</div>
  </Tabs>
</div>
```

Dialog, Tabs, Menu and the header drawer carry Alpine directives and import one client module (`@mitena-ui/astro/client`) that starts Alpine with the `@mitena-ui/alpine` plugin and loads HTMX. Pages built only from static components ship no JavaScript.

**Plain HTML** (no build step)

```html
<link rel="stylesheet" href="https://unpkg.com/@mitena-ui/styles/dist/mitena.css" />
<script src="https://unpkg.com/@mitena-ui/dom/dist/mitena-dom.iife.js" defer></script>

<button class="mi-button" data-intent="primary" data-mi-open="hello">Open</button>
<dialog id="hello" class="mi-dialog" data-mi-dialog aria-labelledby="hello-title">
  <h2 id="hello-title" data-part="title">Hello</h2>
  <button class="mi-button" data-mi-close>Close</button>
</dialog>
```

The [guides](https://afshinhaghighat.github.io/mitena-ui/getting-started/) cover each framework in depth, and every component page has a framework switch with live examples and source.

## Design tokens

Mitena UI puts a token layer between Tailwind's base and the components, so a theme can change far more than colors:

```
primitives        --mi-space-4, --mi-radius-md, --mi-font-size-sm, --mi-shadow-color …
brand + semantic  --mi-brand-600, --mi-action, --mi-radius-control, --mi-surface … (per theme and brand)
system roles      --mi-control-height-md, --mi-inset-md, --mi-border-width-control, --mi-shadow-md …
component tokens  --mi-button-padding-x-md, --mi-card-shadow, --mi-input-border-focus, --mi-tabs-indicator-height …
```

Each tier aliases the one above, so you change as little or as much as you need. A rebrand touches brand ramps, a density change touches system roles, and a one-off tweak touches a single component token:

```css
:root { --mi-button-radius: 999px; }
<section data-mi-tokens style="--mi-control-height-md: 48px">…</section>
```

- **From Figma.** Export your Figma variables (W3C DTCG) or a Tokens Studio file and run `npx mitena-tokens import Light.tokens.json Dark.tokens.json --name acme --css`. Token names are matched against Mitena's, unknown ones are reported with suggestions, and the result is a versioned theme override plus its CSS. `npx mitena-tokens export` goes the other way, and the Figma kit has the same System and Component collections.
- **With Tailwind CSS v4.** `tailwind.css` registers every token as a theme variable, so your own markup can use `px-mi-button-padding-x-md`, `rounded-mi-card` or `shadow-mi-card`. Add `tailwind-base.css` and it works the other way round: your `@theme` spacing, radius, font and color scales drive Mitena UI.
- **In the browser.** The [Design tokens page](https://afshinhaghighat.github.io/mitena-ui/design-tokens/) has a live playground with presets (Compact, Comfortable, Pill, Brutalist, Soft), a Figma importer and a reference of every token, and each component page lists the tokens it reads. A contract test fails the build if a component token is not used by any component.

![Design tokens page: the token playground with the Brutalist preset applied to live components](.github/assets/design-tokens.webp)

## Theming

Set the theme and brand with attributes, anywhere in the tree:

```html
<html data-mi-theme="auto" data-mi-brand="mitena">
  …
  <section data-mi-theme="dark" data-mi-brand="pomegranate" dir="rtl" lang="fa">…</section>
</html>
```

To make your own brand, open the [theme editor](https://afshinhaghighat.github.io/mitena-ui/theme-editor/), pick seed colors, fonts, radii and component tokens (or import a Figma tokens file), watch both reference apps update, check contrast, then export a versioned JSON override and its CSS. You can also build the CSS from the command line:

```sh
npx mitena-tokens override theme.json --out theme.css
```

![Theme editor with the Caspian night preset applied to live components](.github/assets/theme-editor-bold.webp)

## UI blocks

![UI blocks gallery with responsive previews, a code tab and theme, brand and direction switches](.github/assets/blocks-bold.webp)

The [blocks gallery](https://afshinhaghighat.github.io/mitena-ui/blocks/) previews every block at desktop, tablet and mobile widths, in light or dark, either brand and either text direction. Copy the HTML and paste it into any Tailwind CSS v4 project that imports the Mitena UI entry.

## Design to code

The registry is the contract between the Figma kit and the code. Each component has an ID such as `mitena/button`, stored in the Figma component's description, so it survives file copies.

```sh
pnpm registry validate --root .                        # IDs, contracts, examples
pnpm registry resolve frame.json --framework react     # Figma frame → imports and props
pnpm registry codeconnect --out figma/                 # Code Connect templates
```

The resolver never guesses: unmapped components, invalid variants and unknown variables are reported with a code and a fix. The [`design-kit`](design-kit) folder holds the generated Figma variables (with a plugin to import them on any plan), the kit manifest and Code Connect templates. See [Figma kit and MCP](https://afshinhaghighat.github.io/mitena-ui/figma/).

## Templates

| | |
| --- | --- |
| ![Saffron Row dashboard](.github/assets/dashboard-bold.webp) | ![Orders in dark mode with the pomegranate brand](.github/assets/dashboard-dark.webp) |
| **Saffron Row** · React dashboard with sortable tables, filters, settings and English, German and Persian | The same app in dark mode with another brand: only tokens change |
| ![Anar Studio storefront in Persian](.github/assets/storefront-fa.webp) | ![Dialog component page: the Astro example in the Code view, with tinted frontmatter and template regions](.github/assets/component-page-sidebar.webp) |
| **Anar Studio** · Astro storefront in English and right-to-left Persian, nearly zero JavaScript | Component docs with a framework switch, live preview and source |

## Packages

| Package | What it does |
| --- | --- |
| [`@mitena-ui/tokens`](packages/tokens) | Token sources, CSS and JSON builds, the contrast gate and the override CLI |
| [`@mitena-ui/styles`](packages/styles) | All component CSS in `mitena.*` cascade layers, plus the Tailwind CSS v4 entry, theme and variants |
| [`@mitena-ui/core`](packages/core) | Variant contracts, ids, locale strings and keyboard helpers |
| [`@mitena-ui/dom`](packages/dom) | Dialog, tabs, menu and disclosure controllers for plain HTML and Astro |
| [`@mitena-ui/react`](packages/react) | React 18 and 19 components |
| [`@mitena-ui/vue`](packages/vue) | Vue 3 components for forms, navigation and overlays, with `v-model` and SSR |
| [`@mitena-ui/angular`](packages/angular) | Standalone, signal-based Angular components for forms, navigation and overlays |
| [`@mitena-ui/astro`](packages/astro) | Native Astro components |
| [`@mitena-ui/alpine`](packages/alpine) | The Alpine.js plugin behind interactive Astro components: `miDialog`, `miTabs`, `miMenu` and `miDisclosure`; also works in any server-rendered stack |
| [`@mitena-ui/registry`](packages/registry) | Component registry, validation, Figma resolution and Code Connect generation |

## Repository

```
packages/          the libraries above
apps/docs          documentation site, UI blocks and theme editor (Astro)
apps/dashboard     React reference app
apps/storefront    Astro reference app
apps/reference     the same screen built natively in Vue and Angular
examples/          acme-extension: a fork-owned component with its own registry
design-kit/        generated Figma variables, plugin, kit manifest, Code Connect
tests/browser      Playwright behavior and accessibility tests
tests/consumers    clean installs into React, Tailwind, Vue, Angular, Astro, Alpine, HTML and Node apps
```

```sh
pnpm install
pnpm build
pnpm test            # unit tests
pnpm test:browser    # Playwright + axe
pnpm test:consumers  # packed packages in real consumer apps
pnpm build:site      # docs, both apps and Storybook, as deployed to Pages
```

CI runs all of this on Node 22 and 24, plus the extension's clean-install and upgrade test. Nothing needs a Figma login or an API key. See [Contributing](https://afshinhaghighat.github.io/mitena-ui/contributing/) and [Releasing](RELEASING.md).

## Changelog and versions

Every merged change is logged in [CHANGELOG.md](CHANGELOG.md), and each version is tagged with a [GitHub release](https://github.com/afshinhaghighat/mitena-ui/releases). All packages share one version. Fixes are patch releases, new features are minor releases, and while Mitena UI is 0.x a breaking change is a minor release marked **Breaking:** in the changelog. A pull request that changes a package or the docs site adds a changeset (`pnpm changeset`); see [Releasing](RELEASING.md).

## Logo

<img src="apps/docs/public/brand/mark.svg" width="48" height="48" alt="" align="left" />

The mark is an **M** with a crescent rising in its valley. *Mitena* is usually given as a Native American
name meaning "born under a new moon", and the mark reads as that coming moon over the letter. It uses the
default brand blue (`#155dfc`), and the wordmark is set in Montserrat 700.

Files live in [`apps/docs/public/brand/`](apps/docs/public/brand/): `logo.svg` and `logo-dark.svg` (lockups),
`mark.svg` (app icon), `mark-square.svg` (full-bleed, for platforms that round corners themselves),
`mark-mono.svg` (single colour, follows `currentColor`) and `icon-512.png`.

## Icons

Mitena UI uses [Lucide](https://lucide.dev). The few icons components draw themselves (close, chevrons, search, steppers, the password eye) are Lucide icons bundled as markup in `@mitena-ui/core` (`icons`, `iconSvg()`), so no adapter needs an icon dependency. For your own icons, use Lucide's package for your stack: `lucide-react`, `@lucide/astro`, `@lucide/vue`, `@lucide/angular` or `lucide-static` for plain HTML. The docs examples do the same.

## Credits

Built with [Tailwind CSS](https://tailwindcss.com) (the v4 entry point and variants), icons from [Lucide](https://lucide.dev) (ISC license) and text effects animated with [Motion](https://motion.dev) (MIT).

Persian text on the docs site, the reference apps and Storybook is set in [Lahzeh](https://fontiran.com)
by Hossein Heidari, a variable Persian-Latin typeface used under license and self-hosted in
`apps/shared/fonts/lahzeh/`. The font ships with the demo sites only, not with any `@mitena-ui/*` package.

## License

[MIT](LICENSE) © [Afshin Haghighatnia](https://afshin.dev)
