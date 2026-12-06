# @mitena-ui/dom

Opt-in browser controllers for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui) in plain HTML and Astro. They own event listeners, focus and dismissal for dialog, disclosure, tabs and menu. `init()` can run any number of times (after an Astro view transition or an HTMX swap) without binding twice, and the function it returns removes every listener it added.

```sh
npm install @mitena-ui/dom @mitena-ui/styles
```

```ts
import { init } from "@mitena-ui/dom";
const destroy = init(document); // or init(someContainer)
```

No build step? Use the standalone script, which exposes `window.Mitena` and initializes on DOM ready:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@mitena-ui/styles/dist/mitena.css" />
<script src="https://cdn.jsdelivr.net/npm/@mitena-ui/dom/dist/mitena-dom.iife.js" defer></script>
```

## Markup contracts

| Control | Markup | Keyboard |
|---|---|---|
| Dialog | `<button data-mi-open="id">` + `<dialog id="id" class="mi-dialog" data-mi-dialog>`; close with `[data-mi-close]` | Escape closes (unless `data-close-on-escape="false"`), focus moves inside and returns to the trigger |
| Disclosure | `<button data-mi-disclosure aria-controls="panel" aria-expanded="false">` | Enter/Space toggle (native button) |
| Tabs | `[data-mi-tabs]` with `role="tablist"`, `role="tab"` + `aria-controls`, `role="tabpanel"` | Arrows (RTL-aware), Home, End; disabled tabs are skipped |
| Menu | `[data-mi-menu]` with `button[aria-haspopup="menu"]` + `[role="menu"]` of `[role="menuitem"]` | ArrowDown/Up open and move, Escape closes to the button, Tab closes, outside click closes |

Dialogs use the native `<dialog>` element, so they render in the top layer while keeping their DOM position: a dialog inside `<section data-mi-theme="dark" dir="rtl">` stays dark and right-to-left with no portal.

## Events

`mi:open`, `mi:close` (dialog), `mi:toggle` (disclosure, `detail.open`), `mi:change` (tabs, `detail.value`), `mi:select` (menu, `detail.value`). All bubble.

## Lower-level helpers

`openDialog`, `closeDialog`, `bindDialogDismiss`, `getFocusable`, `initialFocusTarget`, `captureFocus`. The React and Alpine adapters use these so behavior matches everywhere.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
