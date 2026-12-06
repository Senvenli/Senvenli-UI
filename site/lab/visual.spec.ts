import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";

/** Every docs example, as the a11y test finds them: site/src/examples/<component>/<example>.tsx. */
const root = new URL("../src/examples/", import.meta.url);
const only = process.env.LAB_ONLY ? process.env.LAB_ONLY.split(",").filter(Boolean) : undefined;
const ids = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((dir) => readdirSync(new URL(`${dir.name}/`, root)).filter((file) => file.endsWith(".tsx") && file !== "index.tsx").map((file) => `${dir.name}/${file.slice(0, -4)}`))
  .filter((id) => !only || only.some((prefix) => id.startsWith(prefix)))
  .sort();

// Calendars and "today" markers read the clock: one fixed day for every run.
const NOW = new Date("2026-03-18T10:30:00Z");

for (const id of ids) {
  for (const theme of ["light", "dark"] as const) {
    test(`${id} ${theme}`, async ({ page }) => {
      // Nothing outside the lab: no fonts, images or data from the network.
      await page.route(/^(?!http:\/\/localhost:5190\/)/, (route) => route.abort());
      await page.clock.setFixedTime(NOW);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(`/?id=${encodeURIComponent(id)}&theme=${theme}`);
      await page.locator("body[data-lab-ready]").waitFor();
      // Lists that load their rows: give them time to finish. Some examples show a loading state on purpose
      // (skeletons, a pending button), so a state that stays is drawn as it is, with its animation stopped.
      await expect(page.locator("[aria-busy='true']")).toHaveCount(0, { timeout: 5_000 }).catch(() => {});
      // Fields that load their options on their own (a ComboBox with loadItems) show a spinner until the first answer.
      await expect(page.locator("[data-slot='field-spinner']")).toHaveCount(0, { timeout: 5_000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await expect(page).toHaveScreenshot(`${id.replace("/", "--")}--${theme}.png`, { fullPage: true });
    });
  }
}
