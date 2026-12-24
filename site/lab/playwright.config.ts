import { defineConfig } from "@playwright/test";

/**
 * The visual lab: every docs example, light and dark, against PNG baselines. Run only in the pinned Playwright
 * Docker image (scripts/visual-lab.sh, and the CI job), so the baselines and the check draw text the same way.
 * overlay-scroll.spec.ts compares no pictures, so it also runs outside Docker.
 */
export default defineConfig({
  testDir: ".",
  testMatch: ["visual.spec.ts", "overlay-scroll.spec.ts", "hidden-inputs.spec.ts"],
  snapshotPathTemplate: "{testDir}/baselines/{arg}{ext}",
  fullyParallel: true,
  workers: process.env.CI ? 4 : undefined,
  retries: 0,
  // Generous: the Mac makes baselines under amd64 emulation, several times slower than CI.
  timeout: 90_000,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "report" }]] : [["list"]],
  outputDir: "results",
  expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css", maxDiffPixelRatio: 0.001 } },
  use: {
    baseURL: "http://localhost:5190",
    viewport: { width: 1024, height: 640 },
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  },
  webServer: { command: "node serve.mjs 5190", url: "http://localhost:5190", reuseExistingServer: false },
});
