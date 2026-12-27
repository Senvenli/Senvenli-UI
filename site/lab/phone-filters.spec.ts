import { expect, test, type Page } from "@playwright/test";

/**
 * The phone's filter panel: from the bottom, as tall as its filters, and the full height with a scrolling middle when
 * they do not fit. Only a real browser can tell: jsdom has no layout. The page is fixtures/phone-filters.tsx.
 */
const PHONE = { width: 390, height: 844 };
const sheet = (page: Page) => page.locator("[data-slot='drawer']");
const box = async (page: Page, slot: string) => (await page.locator(`[data-slot='${slot}']`).boundingBox())!;

async function openPanel(page: Page, name: string, locale: string) {
  await page.setViewportSize(PHONE);
  await page.goto(`/?fixture=phone-filters&name=${name}&locale=${locale}`);
  await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
  await page.locator("[data-slot='data-table-filters']").click();
  await sheet(page).waitFor();
  // The sheet slides in; it has arrived when its lower edge is the screen's.
  await expect.poll(async () => { const b = await box(page, "drawer"); return Math.round(b.y + b.height); }).toBe(PHONE.height);
}
const bodyOverflow = (page: Page) => page.locator("[data-slot='drawer-body']").evaluate((e) => e.scrollHeight - e.clientHeight);

for (const locale of ["en", "ar"]) {
  test(`few ${locale}: as tall as its filters, full width`, async ({ page }) => {
    await openPanel(page, "few", locale);
    const b = await box(page, "drawer");
    expect(b.width).toBe(PHONE.width);
    expect(b.y).toBeGreaterThan(100);
    expect(await bodyOverflow(page)).toBeLessThanOrEqual(1);
    const field = (await sheet(page).locator("[data-variant='field']").first().boundingBox())!;
    expect(field.width).toBeGreaterThan(PHONE.width - 60);
  });

  test(`many ${locale}: the full height, only the middle scrolls`, async ({ page }) => {
    await openPanel(page, "many", locale);
    expect((await box(page, "drawer")).y).toBeLessThan(40);
    expect(await bodyOverflow(page)).toBeGreaterThan(100);
    const footer = await box(page, "drawer-footer");
    expect(Math.round(footer.y + footer.height)).toBe(PHONE.height);
  });
}
