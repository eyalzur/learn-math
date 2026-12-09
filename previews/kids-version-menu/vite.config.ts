import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "../../package.json";
// Mock-first harness for kids-version-menu: the map, the avatar menu with "מה חדש" with demo data.
export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 100_000_000, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } },
});
