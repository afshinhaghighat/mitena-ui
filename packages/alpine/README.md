# @mitena-ui/alpine

Alpine.js plugin for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui), and the hydration layer behind the interactive [`@mitena-ui/astro`](../astro) components (with HTMX alongside). It registers four reactive components (`miDialog`, `miTabs`, `miDisclosure` and `miMenu`). They share keyboard and focus behavior with the React and Astro adapters through `@mitena-ui/core` and `@mitena-ui/dom`, and they use the same `@mitena-ui/styles` classes.

## Install

```sh
pnpm add @mitena-ui/alpine @mitena-ui/styles alpinejs
```

```js
import Alpine from "alpinejs";
import mitena from "@mitena-ui/alpine";
import "@mitena-ui/styles";

Alpine.plugin(mitena);
Alpine.start();
```

In Astro you usually don't install this yourself: `@mitena-ui/astro` brings it, and its Dialog, Tabs and Menu render the directives below for you. If you already run Alpine through `@astrojs/alpinejs`, call `Alpine.plugin(mitena)` in its `entrypoint`; the Astro components then reuse your `window.Alpine`.

Outside Astro, the plugin works the same in any server-rendered stack (Rails, Laravel, Django, Go templates) and pairs well with HTMX, because Alpine initializes swapped-in HTML on its own.

## Components

Every component exposes its state to your markup and emits a DOM event when it changes, so you can react with `@mi-change`, `@mi-select` and so on.

### Dialog

```html
<div x-data="miDialog()">
  <button class="mi-button" @click="show()">Invite</button>
  <dialog x-ref="dialog" aria-labelledby="invite-title">
    <div data-part="header"><h2 data-part="title" id="invite-title">Invite a teammate</h2></div>
    <div data-part="body">…</div>
    <div data-part="footer"><button class="mi-button" data-intent="secondary" @click="hide()">Cancel</button></div>
  </dialog>
</div>
```

`x-data="miDialog()"` can also sit on the `<dialog>` itself; then any element on the page with `data-mi-open="<dialog id>"` opens it, and `data-mi-close` inside it closes it.

`open` is reactive (`x-text="open"`, `x-model`-friendly). Options: `miDialog({ open, closeOnEscape, closeOnOutsideClick, lockScroll })`. The dialog uses the native top layer, so it inherits the surrounding theme and `dir`. Focus moves inside on open and returns to the trigger on close. Emits `mi-open` and `mi-close`.

### Tabs

```html
<div x-data="miTabs({ value: 'profile' })" @mi-change="console.log($event.detail.value)">
  <div x-bind="tablist('Account settings')">
    <button x-bind="tab('profile')">Profile</button>
    <button x-bind="tab('billing')">Billing</button>
  </div>
  <div x-bind="panel('profile')">…</div>
  <div x-bind="panel('billing')">…</div>
</div>
```

Arrow keys follow the text direction, Home and End jump, and disabled tabs are skipped. Without `value`, the first enabled tab is selected. Pass `orientation: "vertical"` for vertical tabs.

### Disclosure

```html
<div x-data="miDisclosure()">
  <button class="mi-button" data-intent="ghost" x-bind="trigger">Order details</button>
  <div x-bind="panel">…</div>
</div>
```

### Menu

```html
<div x-data="miMenu()" @mi-select="archive($event.detail.value)">
  <button class="mi-button" data-intent="secondary" x-bind="button">Actions</button>
  <div x-bind="menu">
    <button x-bind="item('edit')">Edit</button>
    <div role="separator"></div>
    <button x-bind="item('archive')" data-tone="danger">Archive</button>
  </div>
</div>
```

The menu opens with Enter, Space or the arrow keys. It closes on Escape, Tab, outside clicks or after a selection, and focus returns to the button.

## Without a bundler

Load Alpine and the plugin as modules:

```html
<script type="module">
  import Alpine from "https://cdn.jsdelivr.net/npm/alpinejs@3.17.6/dist/module.esm.js";
  import mitena from "https://cdn.jsdelivr.net/npm/@mitena-ui/alpine/+esm";
  Alpine.plugin(mitena);
  Alpine.start();
</script>
```

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
