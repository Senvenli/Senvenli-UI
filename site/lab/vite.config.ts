import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { aliases } from "../aliases.ts";

/** The visual lab's page: every docs example, one per URL. Built on the host, served to Playwright in Docker. */
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  // Examples show the site's avatars and logos.
  publicDir: "../public",
  plugins: [tailwindcss()],
  // @senvenli/react is compiled from its sources (aliases.ts); without dedupe its lucide-react import would resolve
  // from packages/react, the lowest supported version, not the one this site pins.
  resolve: { alias: aliases, dedupe: ["lucide-react"] },
  esbuild: { jsx: "automatic" },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 10_000,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === "MODULE_LEVEL_DIRECTIVE" || (warning.code === "SOURCEMAP_ERROR" && warning.loc?.line === 1)) return;
        warn(warning);
      },
    },
  },
});
