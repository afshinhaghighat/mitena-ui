import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// BASE is set when the dashboard is published inside the docs site on GitHub Pages.
export default defineConfig({
  base: process.env.BASE ?? "/",
  plugins: [react()],
  build: { outDir: process.env.OUT_DIR ?? "dist", emptyOutDir: true },
});
