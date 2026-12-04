import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://afshinhaghighat.github.io",
  base: process.env.DOCS_BASE ?? "/motifspan-ui",
  trailingSlash: "always",
  integrations: [mdx(), react()],
  markdown: { shikiConfig: { themes: { light: "github-light", dark: "github-dark" } } },
});
