import { defineConfig } from "vite";

// Bundles a standalone script for <script> use without a build step.
// Library ESM output comes from tsc (dist/*.js) so consumers can tree-shake.
export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: "src/auto.ts",
      name: "MotifspanDom",
      formats: ["iife"],
      fileName: () => "motifspan-dom.iife.js",
    },
    minify: true,
    sourcemap: true,
  },
});
