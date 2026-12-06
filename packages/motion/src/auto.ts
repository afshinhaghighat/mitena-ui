/**
 * Side-effect entry: starts text effects on load and again after HTMX swaps
 * or Astro view transitions. `import "@mitena-ui/motion/auto";`
 */
import { initTextEffects } from "./effects.ts";

const run = (root: ParentNode = document) => void initTextEffects(root);
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => run(), { once: true });
else run();
document.addEventListener("htmx:afterSwap", (event) => run((event.target as Element | null) ?? document));
document.addEventListener("astro:page-load", () => run());

export { initTextEffects };
