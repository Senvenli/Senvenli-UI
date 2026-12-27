import { expect, test } from "@playwright/test";

/**
 * The cropper's buttons in a dialog's footer band, in a real browser: side by side, or one under the other at the same
 * width when a language's words are too long for a small phone. fixtures/cropper-dialog.tsx.
 */
for (const { width, locale } of [
  { width: 1024, locale: "en" }, { width: 390, locale: "en" }, { width: 390, locale: "ar" }, { width: 320, locale: "de" },
]) {
  test(`${width}px ${locale}: header and footer bands, no ragged buttons`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/?fixture=cropper-dialog&locale=${locale}`);
    await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
    await expect(page.locator("[data-slot='dialog-header']")).toBeVisible();
    const footer = page.locator("[data-slot='dialog-footer']");
    await expect(footer).toBeVisible();
    await expect(page.locator("[data-slot='image-cropper-actions']")).toHaveCount(0);
    await expect(footer.locator("[data-slot='dialog-primary']")).toBeEnabled();
    const [cancel, save] = await footer.locator("button").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const room = await footer.evaluate((e) => ({ inside: e.clientWidth - parseFloat(getComputedStyle(e).paddingLeft) * 2, wide: e.scrollWidth - e.clientWidth }));
    expect(room.wide).toBe(0);
    if (Math.abs(cancel!.top - save!.top) < 1) return;
    // Under each other: both as wide as the footer, the main action on top.
    expect(Math.abs(cancel!.width - save!.width)).toBeLessThan(1);
    expect(Math.abs(save!.width - room.inside)).toBeLessThan(1);
    expect(save!.top).toBeLessThan(cancel!.top);
  });
}
