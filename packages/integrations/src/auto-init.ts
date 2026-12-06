import type { ChartConfiguration } from "chart.js";

const bound = new WeakSet<Element>();
const once = (el: Element) => (bound.has(el) ? false : (bound.add(el), true));

/**
 * Binds every integration found under `root` from plain HTML. Each library
 * is imported only when its markup is on the page.
 *
 *   <figure class="mi-chart" data-mi-chart><canvas role="img" aria-label="…"></canvas>
 *     <script type="application/json" data-part="config">{ "type": "line", "data": … }</script></figure>
 *   <div class="mi-map" data-mi-map data-center="52.52,13.40" data-zoom="12" aria-label="…">
 *     <div data-part="canvas"></div><ul data-part="places"><li data-lat="…" data-lng="…" data-description="…">Name</li></ul></div>
 *   <ul class="mi-sortable" data-mi-sortable>…<li data-id="a"><button data-part="handle">…</button>…</li></ul>
 *   <div class="mi-editor" data-mi-editor>…</div>
 *   <button data-mi-confetti>Celebrate</button>
 */
export async function initIntegrations(root: ParentNode = document): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  const charts = [...root.querySelectorAll<HTMLElement>("[data-mi-chart]")].filter(once);
  if (charts.length) {
    jobs.push(
      import("./chart.ts").then(({ mountChart }) =>
        Promise.all(
          charts.map((fig) => {
            const canvas = fig.querySelector("canvas");
            const json = fig.querySelector('script[type="application/json"]')?.textContent;
            if (!canvas || !json) return null;
            return mountChart(canvas, JSON.parse(json) as ChartConfiguration);
          }),
        ),
      ),
    );
  }
  const maps = [...root.querySelectorAll<HTMLElement>("[data-mi-map]")].filter(once);
  if (maps.length) {
    jobs.push(
      import("./map.ts").then(({ mountMap }) =>
        Promise.all(
          maps.map(async (el) => {
            const canvas = el.querySelector<HTMLElement>('[data-part="canvas"]') ?? el;
            const places = [...el.querySelectorAll<HTMLElement>('[data-part="places"] [data-lat]')];
            const [lat, lng] = (el.dataset.center ?? "0,0").split(",").map(Number) as [number, number];
            const mounted = await mountMap(canvas, {
              center: [lat, lng],
              zoom: Number(el.dataset.zoom ?? 12),
              markers: places.map((p) => ({ lat: Number(p.dataset.lat), lng: Number(p.dataset.lng), label: p.dataset.label ?? p.textContent?.trim() ?? "", description: p.dataset.description })),
              ...(el.dataset.tiles ? { tiles: el.dataset.tiles } : {}),
            });
            places.forEach((p, i) => {
              const button = p.querySelector("button") ?? p;
              button.addEventListener("click", () => mounted.focusMarker(i));
            });
          }),
        ),
      ),
    );
  }
  const lists = [...root.querySelectorAll<HTMLElement>("[data-mi-sortable]")].filter(once);
  if (lists.length) jobs.push(import("./sortable.ts").then(({ mountSortable }) => Promise.all(lists.map((l) => mountSortable(l, l.dataset.group ? { group: l.dataset.group } : {})))));
  const editors = [...root.querySelectorAll<HTMLElement>("[data-mi-editor]")].filter(once);
  if (editors.length) jobs.push(import("./editor.ts").then(({ mountEditor }) => Promise.all(editors.map((e) => mountEditor(e)))));
  const buttons = [...root.querySelectorAll<HTMLElement>("[data-mi-confetti]")].filter(once);
  if (buttons.length) {
    jobs.push(
      import("./confetti.ts").then(({ celebrate }) =>
        buttons.forEach((b) => b.addEventListener("click", () => void celebrate({ from: b, ...(b.dataset.count ? { particleCount: Number(b.dataset.count) } : {}) }))),
      ),
    );
  }
  await Promise.all(jobs);
}
