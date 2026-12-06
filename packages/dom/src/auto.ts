/**
 * Script-tag entry: `<script src=".../mitena-dom.iife.js" defer></script>`
 * exposes `window.Mitena` and initializes the page once the DOM is ready.
 * Add `data-manual` to the script tag to skip auto-init.
 */
import * as api from "./index.ts";

declare global {
  interface Window {
    Mitena: typeof api;
  }
}

window.Mitena = api;
const script = document.currentScript;
if (!script?.hasAttribute("data-manual")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => api.init(), { once: true });
  else api.init();
}
