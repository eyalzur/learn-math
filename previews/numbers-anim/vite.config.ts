import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Mock-first harness for numbers-to-20 explanation animations: real grade-1 questions with demo data.
export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify("preview") },
  build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 100_000_000, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } },
});
