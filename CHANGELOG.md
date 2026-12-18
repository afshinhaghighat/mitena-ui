# Changelog

All notable changes to Mitena UI are recorded here. Every `@mitena-ui/*` package and the docs site share one version, so one entry covers the whole release. Each package also keeps its own `CHANGELOG.md` with the changes that touched it.

Versions follow [Semantic Versioning](https://semver.org). While Mitena UI is in 0.x, new features and breaking changes bump the minor version and fixes bump the patch version. How releases are made is described in [RELEASING.md](RELEASING.md).

Releases up to 0.7.0 were recorded after the fact from the merged pull requests and tagged on the commits where they landed. The project was called Motifspan UI until 0.5.0.

## [0.7.1](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.7.1) - 2026-12-18

### Fixes and improvements

- The docs site has a changelog page built from `CHANGELOG.md`, with a release timeline and a Next release section for merged changesets; a search dialog with page-type filters (All, Docs, Components, Blocks, Templates), result icons, breadcrumbs and descriptions that now also finds UI blocks, templates and release notes; and a version menu in the header that shows the current release and links to earlier release notes. The phone header no longer overflows. ([#45](https://github.com/afshinhaghighat/mitena-ui/pull/45)) (`docs site`)
- Docs pages get an "On this page" table of contents beside the content, which highlights the section you are reading and links to "Edit this page" on GitHub. ([#41](https://github.com/afshinhaghighat/mitena-ui/pull/41)) (`docs site`)
- The docs table of contents now highlights the section you jump to: clicked entries become active right away, and headings no longer stop twice the header height below the top. ([#42](https://github.com/afshinhaghighat/mitena-ui/pull/42)) (`docs site`)
- Docs: the releases page says the `@mitena-ui/*` packages are published to npm with provenance through trusted publishing. ([#48](https://github.com/afshinhaghighat/mitena-ui/pull/48)) (`docs site`)
- The README and docs now match the library: 95 components (38 stable, 57 beta) instead of 38, a component catalog by category, a framework coverage table, the motion and integrations packages in the package lists and install steps, and new screenshots of the component index and the chart integration. ([#44](https://github.com/afshinhaghighat/mitena-ui/pull/44)) (`docs site`)
- Docs: source, edit and changelog links follow the new `stage` and `prod` branches, and the releases page describes the stage-to-prod promotion. ([#46](https://github.com/afshinhaghighat/mitena-ui/pull/46)) (`docs site`)

## [0.7.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.7.0) - 2026-12-06

### Features

- 13 form controls: input group, file input, range slider, color picker, number input, strong password, character count, PIN input, repeater, search box, combobox, advanced select (multiple combobox with chips) and time picker. Shared helpers such as `passwordStrength`, `parseTime` and `matchesQuery` live in `@mitena-ui/core`, and `init()` binds the new controllers by default ([#33](https://github.com/afshinhaghighat/mitena-ui/pull/33))
- Context menu and popover overlays, with `computeFloating` and `computeAtPoint` positioning in `@mitena-ui/core` ([#34](https://github.com/afshinhaghighat/mitena-ui/pull/34))
- New package `@mitena-ui/integrations`: themed, accessible wrappers for Chart.js, Leaflet, SortableJS, Tiptap and canvas-confetti, for React, Astro and plain HTML. Each library is an optional peer dependency ([#34](https://github.com/afshinhaghighat/mitena-ui/pull/34))
- Lucide icons across the library, docs and examples. Built-in component icons come from `icons` and `iconSvg()` in `@mitena-ui/core` ([#35](https://github.com/afshinhaghighat/mitena-ui/pull/35))
- New package `@mitena-ui/motion` with ten text effects built on Motion: blur, circular, dynamic, focus, glitch, gradient, shimmer, split, typewriter and wavy. All of them respect reduced motion ([#36](https://github.com/afshinhaghighat/mitena-ui/pull/36))
- Redesigned docs home page: a grid hero with a sign-in form, a right-to-left section with the same screen in English and Persian, and credits for Tailwind CSS, Lucide and Motion ([#37](https://github.com/afshinhaghighat/mitena-ui/pull/37), [#38](https://github.com/afshinhaghighat/mitena-ui/pull/38), [#39](https://github.com/afshinhaghighat/mitena-ui/pull/39))
- **Breaking:** the default brand is renamed from `motif` to `mitena`. Use `data-mi-brand="mitena"` (or `brand="mitena"` on `ThemeScope`) and the `mi-brand-mitena:` Tailwind variant ([#32](https://github.com/afshinhaghighat/mitena-ui/pull/32))

### Fixes and improvements

- Inputs follow the Preline look: a light grey border that turns brand blue with a 1px ring on focus ([#38](https://github.com/afshinhaghighat/mitena-ui/pull/38))
- The product is always written "Mitena UI" in docs, examples and the Figma kit, and the README screenshots are retaken ([#32](https://github.com/afshinhaghighat/mitena-ui/pull/32))

## [0.6.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.6.0) - 2026-12-06

### Features

- 16 base components: avatar group, blockquote, chat bubbles, carousel, collapse, styled icons, timeline, marquee, devices, rating, calendar, datepicker, list group, legend indicator, file upload progress and tree view ([#28](https://github.com/afshinhaghighat/mitena-ui/pull/28))
- Layout and typography components: columns, layout splitter, prose, figure, links, divider, kbd and custom scrollbar ([#29](https://github.com/afshinhaghighat/mitena-ui/pull/29))
- Navigation components: stepper, scrollspy and mega menu ([#31](https://github.com/afshinhaghighat/mitena-ui/pull/31))
- The Mitena UI logo and wordmark ([#30](https://github.com/afshinhaghighat/mitena-ui/pull/30))

## [0.5.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.5.0) - 2026-12-06

### Breaking changes

- The project is renamed from Motifspan UI to Mitena UI. CSS classes, custom properties and data attributes use the `mi-` prefix (`mi-button`, `--mi-*`, `data-mi-*`) ([#26](https://github.com/afshinhaghighat/mitena-ui/pull/26))
- Packages move to the `@mitena-ui` npm scope, for example `@mitena-ui/react` ([#27](https://github.com/afshinhaghighat/mitena-ui/pull/27))

## [0.4.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.4.0) - 2026-12-06

### Features

- Interactive Astro components (Dialog, Tabs, Menu and the Header drawer) hydrate with Alpine.js and HTMX through a shared `astro/client` module, so `hx-*` and `x-*` attributes work on them directly ([#24](https://github.com/afshinhaghighat/mitena-ui/pull/24), [#25](https://github.com/afshinhaghighat/mitena-ui/pull/25))
- Docs examples show Preview and Code tabs with a copy button and Shiki highlighting ([#24](https://github.com/afshinhaghighat/mitena-ui/pull/24))
- Persian text uses the Lahzeh typeface ([#21](https://github.com/afshinhaghighat/mitena-ui/pull/21))
- **Breaking:** brand headings use bold Montserrat. The `font.family.playfair` primitive is removed ([#22](https://github.com/afshinhaghighat/mitena-ui/pull/22))

### Fixes and improvements

- Clearer docs sidebar hierarchy with bold group headings ([#23](https://github.com/afshinhaghighat/mitena-ui/pull/23))

## [0.3.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.3.0) - 2026-12-05

### Features

- Vue 3 adapter with the forms, navigation and overlays slice, `v-model` on form controls and native dialog behavior ([#18](https://github.com/afshinhaghighat/mitena-ui/pull/18))
- Angular adapter with standalone, signal-based components, partial-compiled for the Angular CLI and server rendering ([#19](https://github.com/afshinhaghighat/mitena-ui/pull/19))
- The Figma kit plugin builds Button and Dialog component sets ([#20](https://github.com/afshinhaghighat/mitena-ui/pull/20))

## [0.2.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.2.0) - 2026-12-04

### Features

- Bright blue is the default brand color ([#14](https://github.com/afshinhaghighat/mitena-ui/pull/14))
- One-line Tailwind CSS v4 setup with theme utilities and variants ([#15](https://github.com/afshinhaghighat/mitena-ui/pull/15))
- Free UI blocks gallery built with Tailwind CSS v4 ([#16](https://github.com/afshinhaghighat/mitena-ui/pull/16))
- Positioned as an open-source alternative to Tailwind Plus ([#17](https://github.com/afshinhaghighat/mitena-ui/pull/17))

## [0.1.0](https://github.com/afshinhaghighat/mitena-ui/releases/tag/v0.1.0) - 2026-12-04

First public preview.

### Features

- Layered design tokens with light, dark and brand themes, and framework-free component contracts ([#1](https://github.com/afshinhaghighat/mitena-ui/pull/1))
- DOM controllers for plain HTML ([#2](https://github.com/afshinhaghighat/mitena-ui/pull/2))
- Styles with cascade layers ([#3](https://github.com/afshinhaghighat/mitena-ui/pull/3))
- Component registry with offline Figma mapping validation ([#4](https://github.com/afshinhaghighat/mitena-ui/pull/4))
- React components and Storybook ([#5](https://github.com/afshinhaghighat/mitena-ui/pull/5))
- Native Astro components with zero-JavaScript statics ([#6](https://github.com/afshinhaghighat/mitena-ui/pull/6))
- Alpine plugin with dialog, tabs, disclosure and menu ([#7](https://github.com/afshinhaghighat/mitena-ui/pull/7))
- Changesets releases and cross-browser behavior tests ([#8](https://github.com/afshinhaghighat/mitena-ui/pull/8))
- Reference apps: a React operations dashboard and an Astro storefront ([#9](https://github.com/afshinhaghighat/mitena-ui/pull/9))
- Docs site with a theme editor, deployed to GitHub Pages ([#10](https://github.com/afshinhaghighat/mitena-ui/pull/10))
- Order Summary extension example with a clean-consumer upgrade test ([#11](https://github.com/afshinhaghighat/mitena-ui/pull/11))
- Consumer fixtures for every supported stack ([#12](https://github.com/afshinhaghighat/mitena-ui/pull/12))
- Figma design kit, project README and screenshots ([#13](https://github.com/afshinhaghighat/mitena-ui/pull/13))
