---
"@mitena-ui/astro": minor
"@mitena-ui/alpine": minor
---

Interactive Astro components (Dialog, Tabs, Menu and the Header drawer) now hydrate with Alpine.js and HTMX through a shared `@mitena-ui/astro/client` module, so `hx-*` and `x-*` attributes work on them directly. `miDialog` can sit on the `<dialog>` itself, and `data-mi-open` triggers anywhere on the page open Alpine dialogs.
