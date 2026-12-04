import { defineConfig } from "astro/config";

// BASE/OUT_DIR are set when the storefront is published inside the docs site.
export default defineConfig({
  base: process.env.BASE ?? "/",
  outDir: process.env.OUT_DIR ?? "dist",
  trailingSlash: "always",
  build: { format: "directory" },
});
