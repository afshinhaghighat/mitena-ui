/**
 * The client layer for interactive Mitena Astro components: Alpine.js with
 * the @mitena-ui/alpine plugin for behavior, and HTMX for server-driven HTML.
 *
 * Dialog, Tabs, Menu and Header import this from a hoisted <script>, so a
 * page loads it once, and only when it uses one of them. Pages built only
 * from static components ship no JavaScript at all.
 *
 * Already running Alpine yourself (for example through @astrojs/alpinejs)?
 * Call Alpine.plugin(mitena) in your entrypoint; this file then reuses
 * your window.Alpine instead of starting a second copy. The same goes for
 * window.htmx.
 */
import Alpine from "alpinejs";
import htmx from "htmx.org";
import mitena from "@mitena-ui/alpine";

type MitenaWindow = Window & { Alpine?: typeof Alpine; htmx?: typeof htmx; __mitenaClient?: boolean };
const w = window as MitenaWindow;

if (!w.__mitenaClient) {
  w.__mitenaClient = true;
  w.htmx ??= htmx;
  if (!w.Alpine) {
    w.Alpine = Alpine;
    Alpine.plugin(mitena);
    Alpine.start();
  }
}

export { Alpine, htmx };
