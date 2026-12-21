import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { aliases } from "./aliases.ts";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  // @senvenli/react is compiled from its sources (aliases.ts); without dedupe its lucide-react import would resolve
  // from packages/react, the lowest supported version, not the one this site pins.
  resolve: { alias: aliases, dedupe: ["lucide-react"] },
  test: {
    // Node, not jsdom: the prerender has no `window`, and a page that reads one must fail here.
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    testTimeout: 30_000,
  },
});
