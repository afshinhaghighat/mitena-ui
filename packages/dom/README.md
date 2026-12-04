# @motifspan/dom

Opt-in browser controllers for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui) in plain HTML and Astro. They own event listeners, focus and dismissal for dialog, disclosure, tabs and menu. `init()` can run any number of times (after an Astro view transition or an HTMX swap) without binding twice, and the function it returns removes every listener it added.

```sh
npm install @motifspan/dom @motifspan/styles
```

```ts
import { init } from "@motifspan/dom";
const destroy = init(document); // or init(someContainer)
```

No build step? Use the standalone script, which exposes `window.Motifspan` and initializes on DOM ready:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@motifspan/styles/dist/motifspan.css" />
<script src="https://cdn.jsdelivr.net/npm/@motifspan/dom/dist/motifspan-dom.iife.js" defer></script>
```

## Markup contracts

| Control | Markup | Keyboard |
|---|---|---|
| Dialog | `<button data-ms-open="id">` + `<dialog id="id" class="ms-dialog" data-ms-dialog>`; close with `[data-ms-close]` | Escape closes (unless `data-close-on-escape="false"`), focus moves inside and returns to the trigger |
| Disclosure | `<button data-ms-disclosure aria-controls="panel" aria-expanded="false">` | Enter/Space toggle (native button) |
| Tabs | `[data-ms-tabs]` with `role="tablist"`, `role="tab"` + `aria-controls`, `role="tabpanel"` | Arrows (RTL-aware), Home, End; disabled tabs are skipped |
| Menu | `[data-ms-menu]` with `button[aria-haspopup="menu"]` + `[role="menu"]` of `[role="menuitem"]` | ArrowDown/Up open and move, Escape closes to the button, Tab closes, outside click closes |

Dialogs use the native `<dialog>` element, so they render in the top layer while keeping their DOM position: a dialog inside `<section data-ms-theme="dark" dir="rtl">` stays dark and right-to-left with no portal.

## Events

`ms:open`, `ms:close` (dialog), `ms:toggle` (disclosure, `detail.open`), `ms:change` (tabs, `detail.value`), `ms:select` (menu, `detail.value`). All bubble.

## Lower-level helpers

`openDialog`, `closeDialog`, `bindDialogDismiss`, `getFocusable`, `initialFocusTarget`, `captureFocus`. The React and Alpine adapters use these so behavior matches everywhere.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
