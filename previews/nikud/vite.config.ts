import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Mock-first harness for nikud — real grade 1–2 text with and without vowel marks.
export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify("preview") },
  build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 100_000_000, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } },
});
