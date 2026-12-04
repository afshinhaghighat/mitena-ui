import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// One build, two native screens: dist/vue/ and dist/angular/.
// The base is relative so the same files work in tests and on GitHub Pages.
export default defineConfig({
  base: "./",
  plugins: [vue()],
  build: {
    outDir: process.env.OUT_DIR ?? "dist",
    emptyOutDir: true,
    // The Angular screen bundles the JIT compiler (about 340 kB gzipped) to link the library at runtime.
    chunkSizeWarningLimit: 1400,
    rollupOptions: { input: { vue: resolve(import.meta.dirname, "vue/index.html"), angular: resolve(import.meta.dirname, "angular/index.html") } },
  },
});
