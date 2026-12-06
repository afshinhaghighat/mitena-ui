# @mitena-ui/integrations

Themed, accessible wrappers for five popular libraries, so they look and behave like the rest of [Mitena UI](https://github.com/afshinhaghighat/mitena-ui): colors, fonts and radii come from the `--mi-*` tokens of the surrounding scope (light, dark or any brand), and every widget works from the keyboard.

| Integration | Library | What Mitena UI adds |
|---|---|---|
| Chart | [Chart.js](https://www.chartjs.org/) | Series palette from the brand, themed grid, ticks, legend and tooltip; re-themes live when `data-mi-theme` or `data-mi-brand` changes; no animation under reduced motion |
| Map | [Leaflet](https://leafletjs.com/) | Brand pin markers, themed popups and controls, dark-mode tiles, a row of place buttons that pan to each marker, scroll-wheel zoom only after focus |
| Sortable list | [SortableJS](https://sortablejs.github.io/Sortable/) | Drag handles plus full keyboard reordering (Space to pick up, arrows to move, Space to drop, Escape to cancel, Alt+Arrow to move in one step) with live announcements |
| Rich text editor | [Tiptap](https://tiptap.dev/) | Toolbar with one tab stop and arrow-key navigation, pressed states, hidden input for forms, prose styles |
| Confetti | [canvas-confetti](https://github.com/catdad/canvas-confetti) | Brand-colored bursts from the element that triggered them; skipped under reduced motion |

Every library is an optional peer dependency and is loaded with a dynamic `import()` only when its widget is on the page. Install the ones you use:

```sh
npm install @mitena-ui/integrations @mitena-ui/styles
npm install chart.js leaflet sortablejs canvas-confetti
npm install @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/extension-placeholder
```

```ts
import "@mitena-ui/styles/mitena.css";
import "@mitena-ui/integrations/integrations.css";
import "leaflet/dist/leaflet.css"; // only if you use the map
```

## React

```tsx
import { Chart, MapView, SortableList, RichTextEditor, ConfettiButton } from "@mitena-ui/integrations/react";

<Chart label="Signups per week, up from 120 to 310" title="Signups" value="310"
  config={{ type: "line", data: { labels, datasets: [{ label: "Signups", data }] } }} />

<MapView label="Our studios" center={[52.52, 13.405]} zoom={12}
  markers={[{ lat: 52.5208, lng: 13.4094, label: "Mitte", description: "Main studio" }]} />

<SortableList label="Release checklist" items={tasks} getId={(t) => t.id} getLabel={(t) => t.title} onReorder={setTasks} />

<RichTextEditor label="Release notes" name="notes" defaultValue="<p>Hello</p>" onChange={setHtml} />

<ConfettiButton onCelebrate={(animated) => !animated && toast("Shipped!")}>Ship it</ConfettiButton>
```

Memoize the chart `config` (or keep it in state): a new object re-creates the chart.

## Plain HTML and Astro

Add the markup and load the auto runner once. It binds everything under `document` and can be called again (`initIntegrations(container)`) after an HTMX swap or view transition.

```html
<figure class="mi-chart" data-mi-chart>
  <figcaption><span data-part="title">Signups</span><span data-part="value">310</span></figcaption>
  <div data-part="plot"><canvas role="img" aria-label="Signups per week, up from 120 to 310"></canvas></div>
  <script type="application/json">{ "type": "bar", "data": { "labels": ["Mon","Tue"], "datasets": [{ "label": "Signups", "data": [120, 310] }] } }</script>
</figure>

<div class="mi-map" data-mi-map data-center="52.52,13.405" data-zoom="12" role="region" aria-label="Our studios">
  <div data-part="canvas"></div>
  <ul data-part="places"><li data-lat="52.5208" data-lng="13.4094" data-description="Main studio"><button type="button">Mitte</button></li></ul>
</div>

<ul class="mi-sortable" data-mi-sortable aria-label="Release checklist">
  <li data-id="qa"><button type="button" data-part="handle" aria-label="Reorder QA pass">⋮⋮</button><span data-part="label">QA pass</span></li>
</ul>

<div class="mi-editor" data-mi-editor data-label="Release notes">
  <div data-part="toolbar" role="toolbar" aria-label="Formatting"><button type="button" data-command="bold" aria-label="Bold">B</button></div>
  <div data-part="content"><p>Hello</p></div>
  <input type="hidden" name="notes" />
</div>

<button class="mi-button" data-intent="primary" data-mi-confetti>Ship it</button>

<script type="module">import "@mitena-ui/integrations/auto";</script>
```

## Lower-level API

`mountChart`, `themeChartConfig`, `mountMap`, `mountSortable`, `enableKeyboardReorder`, `mountEditor`, `runEditorCommand`, `enableToolbarKeys`, `celebrate`, `readTheme`, `watchTheme`, `withAlpha`. Each `mount*` returns an object with `destroy()`.

Map tiles default to OpenStreetMap's public servers, which are fine for demos but not for production traffic; pass `tiles` and `attribution` for your provider.

Toolbar and handle icons are from [Lucide](https://lucide.dev) (ISC).

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
