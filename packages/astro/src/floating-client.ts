/**
 * Client layer for the ContextMenu and Popover Astro components: the
 * framework-free @mitena-ui/dom controllers, bound on load and again after
 * HTMX swaps or view transitions.
 */
import { initContextMenus, initPopovers } from "@mitena-ui/dom";

const run = (root: ParentNode = document) => {
  initContextMenus(root);
  initPopovers(root);
};

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => run(), { once: true });
else run();
document.addEventListener("htmx:afterSwap", (event) => run((event.target as Element | null) ?? document));
document.addEventListener("astro:page-load", () => run());
