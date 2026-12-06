---
"@mitena-ui/tokens": minor
"@mitena-ui/styles": minor
"@mitena-apps/docs": minor
---

Design tokens for every detail. A new system-role tier (control heights, paddings, insets, border widths, shadows, focus ring) and 208 component tokens across 22 components let a theme change padding, text size, radius, border width, shadow and height of any component, not just colors. `@mitena-ui/tokens` imports Figma variables, Tokens Studio and DTCG files as theme overrides (`mitena-tokens import`), exports them back (`mitena-tokens export`), and builds both Tailwind v4 bridges: `tailwind.css` now exposes every token as a theme variable, and the new `@mitena-ui/styles/tailwind-base.css` lets a Tailwind `@theme` drive Mitena UI. Theme overrides move to format 0.2 (adds `primitives` and `system`; 0.1 still loads), and `data-mi-tokens` re-resolves tokens on any element. The docs gain a Design tokens page with a live playground, presets and a Figma importer, a Tokens tab in the theme editor, and a token table on every component page.
