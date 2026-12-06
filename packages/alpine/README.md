# @motifspan/alpine

Alpine.js plugin for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui), and the hydration layer behind the interactive [`@motifspan/astro`](../astro) components (with HTMX alongside). It registers four reactive components (`msDialog`, `msTabs`, `msDisclosure` and `msMenu`). They share keyboard and focus behavior with the React and Astro adapters through `@motifspan/core` and `@motifspan/dom`, and they use the same `@motifspan/styles` classes.

## Install

```sh
pnpm add @motifspan/alpine @motifspan/styles alpinejs
```

```js
import Alpine from "alpinejs";
import motifspan from "@motifspan/alpine";
import "@motifspan/styles";

Alpine.plugin(motifspan);
Alpine.start();
```

In Astro you usually don't install this yourself: `@motifspan/astro` brings it, and its Dialog, Tabs and Menu render the directives below for you. If you already run Alpine through `@astrojs/alpinejs`, call `Alpine.plugin(motifspan)` in its `entrypoint`; the Astro components then reuse your `window.Alpine`.

Outside Astro, the plugin works the same in any server-rendered stack (Rails, Laravel, Django, Go templates) and pairs well with HTMX, because Alpine initializes swapped-in HTML on its own.

## Components

Every component exposes its state to your markup and emits a DOM event when it changes, so you can react with `@ms-change`, `@ms-select` and so on.

### Dialog

```html
<div x-data="msDialog()">
  <button class="ms-button" @click="show()">Invite</button>
  <dialog x-ref="dialog" aria-labelledby="invite-title">
    <div data-part="header"><h2 data-part="title" id="invite-title">Invite a teammate</h2></div>
    <div data-part="body">…</div>
    <div data-part="footer"><button class="ms-button" data-intent="secondary" @click="hide()">Cancel</button></div>
  </dialog>
</div>
```

`x-data="msDialog()"` can also sit on the `<dialog>` itself; then any element on the page with `data-ms-open="<dialog id>"` opens it, and `data-ms-close` inside it closes it.

`open` is reactive (`x-text="open"`, `x-model`-friendly). Options: `msDialog({ open, closeOnEscape, closeOnOutsideClick, lockScroll })`. The dialog uses the native top layer, so it inherits the surrounding theme and `dir`. Focus moves inside on open and returns to the trigger on close. Emits `ms-open` and `ms-close`.

### Tabs

```html
<div x-data="msTabs({ value: 'profile' })" @ms-change="console.log($event.detail.value)">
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
<div x-data="msDisclosure()">
  <button class="ms-button" data-intent="ghost" x-bind="trigger">Order details</button>
  <div x-bind="panel">…</div>
</div>
```

### Menu

```html
<div x-data="msMenu()" @ms-select="archive($event.detail.value)">
  <button class="ms-button" data-intent="secondary" x-bind="button">Actions</button>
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
  import motifspan from "https://cdn.jsdelivr.net/npm/@motifspan/alpine/+esm";
  Alpine.plugin(motifspan);
  Alpine.start();
</script>
```

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
