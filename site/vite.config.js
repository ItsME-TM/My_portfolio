import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the repository root, so the build lands there: ../index.html and ../assets/
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "..", emptyOutDir: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 800 },
});
