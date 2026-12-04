import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://afshinhaghighat.github.io",
  base: process.env.DOCS_BASE ?? "/motifspan-ui",
  trailingSlash: "always",
  integrations: [mdx(), react(), vue()],
  markdown: { shikiConfig: { themes: { light: "github-light", dark: "github-dark" } } },
  // Tailwind only compiles stylesheets that import it: the UI block previews.
  vite: { plugins: [tailwindcss()] },
});
