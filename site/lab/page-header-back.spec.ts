import { expect, test, type Page } from "@playwright/test";

/**
 * The back arrow and the title's first line share one middle. Only a real browser can tell: jsdom has no layout.
 * The page is fixtures/page-header-back.tsx.
 */
async function open(page: Page, name: string, width: number, locale = "en") {
  await page.setViewportSize({ width, height: 640 });
  await page.goto(`/?fixture=page-header-back&name=${name}&locale=${locale}`);
  await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}
const middle = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => { const box = e.getBoundingClientRect(); return box.top + box.height / 2; });
const ARROW = "[data-slot='page-header-back-row'] a";
/** The middle of the title's first line, and how many lines it has. */
const title = (page: Page) =>
  page.locator("h1").evaluate((e) => {
    const line = parseFloat(getComputedStyle(e).lineHeight);
    const box = e.getBoundingClientRect();
    return { first: box.top + line / 2, lines: Math.round(box.height / line) };
  });
const height = (page: Page, slot: string) => page.locator(`[data-slot='${slot}']`).evaluate((e) => e.getBoundingClientRect().height);

for (const width of [640, 768, 1024, 1456]) {
  for (const kind of ["title", "described", "long", "actions"]) {
    for (const locale of ["en", "ar"]) {
      test(`bar ${kind} ${width}px ${locale}: the arrow is on the title's first line`, async ({ page }) => {
        await open(page, `bar-${kind}`, width, locale);
        const { first, lines } = await title(page);
        if (kind === "long" && width < 1024) expect(lines).toBeGreaterThan(1);
        expect(Math.abs((await middle(page, ARROW)) - first)).toBeLessThanOrEqual(0.5);
        // Under 1024px the menu button stands before the arrow, on the same line.
        if (width < 1024) expect(Math.abs((await middle(page, "[data-slot='page-header-menu'] button")) - first)).toBeLessThanOrEqual(0.5);
        if (kind !== "long") expect(await height(page, "page-header-bar")).toBe(64);
      });
    }
  }
}

test("on its own: the arrow is on the title's first line, and the header is as tall as before", async ({ page }) => {
  await open(page, "inline-title", 1024);
  expect(Math.abs((await middle(page, ARROW)) - (await title(page)).first)).toBeLessThanOrEqual(0.5);
  expect(await height(page, "page-header-inline")).toBe(32);
  await open(page, "inline-described", 1024);
  expect(Math.abs((await middle(page, ARROW)) - (await title(page)).first)).toBeLessThanOrEqual(0.5);
});

test("on a phone the arrow stays centred beside the title and its line", async ({ page }) => {
  await open(page, "bar-described", 390);
  expect(Math.abs((await middle(page, ARROW)) - (await middle(page, "[data-slot='page-header-text']")))).toBeLessThanOrEqual(0.5);
});
