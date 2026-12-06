/**
 * Side-effect entry: binds integrations on load and again after HTMX swaps
 * or Astro view transitions. `import "@mitena-ui/integrations/auto";`
 */
import { initIntegrations } from "./auto-init.ts";

const run = (root: ParentNode = document) => void initIntegrations(root);

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => run(), { once: true });
else run();
document.addEventListener("htmx:afterSwap", (event) => run((event.target as Element | null) ?? document));
document.addEventListener("astro:page-load", () => run());

export { initIntegrations };
