/**
 * Client layer for the Carousel, Calendar, DatePicker and Splitter Astro components:
 * the framework-free @mitena-ui/dom controllers, bound on load and again after
 * HTMX swaps new markup in. Loaded once per page from a hoisted <script>.
 */
import { initCalendars, initCarousels, initDatePickers, initSplitters } from "@mitena-ui/dom";

const run = (root: ParentNode = document) => {
  initCarousels(root);
  initCalendars(root);
  initDatePickers(root);
  initSplitters(root);
};

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => run(), { once: true });
else run();
document.addEventListener("htmx:afterSwap", (event) => run((event.target as Element | null) ?? document));
document.addEventListener("astro:page-load", () => run());
