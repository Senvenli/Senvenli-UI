import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// `NEWEST_ARIA=1` (pnpm test:newest-aria) runs the same tests on the newest React Aria Components an app may install
// (devDependency `react-aria-components-newest`) instead of the lowest version of the peer range.
const newestAria = process.env.NEWEST_ARIA
  ? { "react-aria-components": fileURLToPath(new URL("./packages/react/node_modules/react-aria-components-newest", import.meta.url)) }
  : {};

export default defineConfig({
  resolve: {
    // Tests run against package sources, no build needed.
    alias: {
      ...newestAria,
      "@senvenli/tokens": fileURLToPath(new URL("./packages/tokens/src/index.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    // Testing Library cleans up after each test only when test globals exist.
    globals: true,
    // The first test of a file is slow when the manifest build (TypeScript compiler) runs in parallel.
    testTimeout: 20_000,
    include: ["packages/*/src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
