import { expect, test } from "@playwright/test";

/** Flat figures in a real browser: level with the page's edge, two in a row on a phone, four on a wide screen. */
for (const name of ["plain", "pressable"]) {
  for (const { width, columns } of [{ width: 320, columns: 2 }, { width: 390, columns: 2 }, { width: 1024, columns: 4 }]) {
    for (const locale of ["en", "ar"]) {
      test(`${name} ${width}px ${locale}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/?fixture=flat-stats&name=${name}&locale=${locale}`);
        await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
        const edge = (e: Element) => {
          const box = e.getBoundingClientRect();
          return Math.round(getComputedStyle(e).direction === "rtl" ? innerWidth - box.right : box.left);
        };
        const values = page.locator("[data-slot='stat-value']");
        const starts = await values.evaluateAll((all) => all.map((e) => {
          const box = e.getBoundingClientRect();
          return Math.round(getComputedStyle(e).direction === "rtl" ? innerWidth - box.right : box.left);
        }));
        expect(new Set(starts).size).toBe(columns);
        // The first figure has a period and a help button: it still stands level with the one beside it.
        const tops = await values.evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().top)));
        expect(tops[1]).toBe(tops[0]);
        expect(starts[0]).toBe(await page.getByTestId("above").evaluate(edge));
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      });
    }
  }
}
