import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";

const base = process.env.DOCS_BASE ?? "/motifspan-ui";

export default defineConfig({
  site: "https://afshinhaghighat.github.io",
  base,
  trailingSlash: "always",
  // The Alpine tab became part of Astro: interactive Astro components hydrate with Alpine + HTMX.
  redirects: {
    "/guides/alpine/": `${base}/guides/astro/#alpine-and-htmx`,
    ...Object.fromEntries(["accordion", "dialog", "menu", "tabs"].map((c) => [`/components/${c}/alpine/`, `${base}/components/${c}/astro/`])),
  },
  integrations: [mdx(), react(), vue()],
  markdown: { shikiConfig: { themes: { light: "github-light", dark: "github-dark" } } },
  // Tailwind only compiles stylesheets that import it: the UI block previews.
  vite: { plugins: [tailwindcss()] },
});
