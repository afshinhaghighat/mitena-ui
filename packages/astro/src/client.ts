/**
 * The client layer for interactive Motifspan Astro components: Alpine.js with
 * the @motifspan/alpine plugin for behavior, and HTMX for server-driven HTML.
 *
 * Dialog, Tabs, Menu and Header import this from a hoisted <script>, so a
 * page loads it once, and only when it uses one of them. Pages built only
 * from static components ship no JavaScript at all.
 *
 * Already running Alpine yourself (for example through @astrojs/alpinejs)?
 * Call Alpine.plugin(motifspan) in your entrypoint; this file then reuses
 * your window.Alpine instead of starting a second copy. The same goes for
 * window.htmx.
 */
import Alpine from "alpinejs";
import htmx from "htmx.org";
import motifspan from "@motifspan/alpine";

type MotifspanWindow = Window & { Alpine?: typeof Alpine; htmx?: typeof htmx; __motifspanClient?: boolean };
const w = window as MotifspanWindow;

if (!w.__motifspanClient) {
  w.__motifspanClient = true;
  w.htmx ??= htmx;
  if (!w.Alpine) {
    w.Alpine = Alpine;
    Alpine.plugin(motifspan);
    Alpine.start();
  }
}

export { Alpine, htmx };
