---
"@motifspan/astro": minor
"@motifspan/alpine": minor
---

Interactive Astro components (Dialog, Tabs, Menu and the Header drawer) now hydrate with Alpine.js and HTMX through a shared `@motifspan/astro/client` module, so `hx-*` and `x-*` attributes work on them directly. `msDialog` can sit on the `<dialog>` itself, and `data-ms-open` triggers anywhere on the page open Alpine dialogs.
