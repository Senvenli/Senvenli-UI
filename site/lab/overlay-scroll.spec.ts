import { expect, test, type Page } from "@playwright/test";

/**
 * A long form in an overlay scrolls inside the overlay: its header and footer stay where they are, and neither the
 * backdrop nor the overlay's own box can scroll. Only a real browser can tell: jsdom has no layout. The usual cause is
 * a scroll area without a position, so the visually hidden inputs inside it are placed against the backdrop.
 */
const CASES = {
  dialog: { overlay: "dialog-overlay", box: "dialog-modal", scroll: "[data-slot='dialog-body']", fixed: ["dialog-header", "dialog-footer"] },
  "dialog-no-footer": { overlay: "dialog-overlay", box: "dialog-modal", scroll: "[data-slot='dialog-body']", fixed: ["dialog-header"] },
  "dialog-fullscreen": { overlay: "dialog-overlay", box: "dialog-modal", scroll: "[data-slot='dialog-body']", fixed: ["dialog-header", "dialog-footer"] },
  "dialog-fullscreen-no-footer": { overlay: "dialog-overlay", box: "dialog-modal", scroll: "[data-slot='dialog-body']", fixed: ["dialog-header"] },
  "drawer-end": { overlay: "drawer-overlay", box: "drawer", scroll: "[data-slot='drawer-body']", fixed: ["drawer-header", "drawer-footer"] },
  "drawer-bottom": { overlay: "drawer-overlay", box: "drawer", scroll: "[data-slot='drawer-body']", fixed: ["drawer-header", "drawer-footer"] },
  "nav-panel": { overlay: "navbar-panel-overlay", box: "navbar-panel", scroll: "[data-slot='navbar-panel-dialog'] .overflow-y-auto", fixed: [] },
  command: { overlay: "command-overlay", box: "command", scroll: "[data-slot='command-results']", fixed: ["command-search", "command-footer"] },
} as const;

const slot = (page: Page, name: string) => page.locator(`[data-slot='${name}']`);
/** How far an element's content reaches past its box, so how far it can be scrolled. */
const overflow = (page: Page, selector: string) => page.locator(selector).evaluate((element) => element.scrollHeight - element.clientHeight);

for (const [name, { overlay, box, scroll, fixed }] of Object.entries(CASES)) {
  for (const locale of ["en", "ar"]) {
    for (const [width, height] of [[1280, 720], [390, 844]] as const) {
      test(`${name} ${locale} ${width}px: only the content scrolls`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(`/?fixture=overlay-scroll&name=${name}&locale=${locale}`);
        await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
        await slot(page, box).waitFor();
        await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
        const tops = async () => Promise.all([box, ...fixed].map(async (part) => Math.round((await slot(page, part).boundingBox())!.y)));
        const before = await tops();

        expect(await overflow(page, scroll), "the content is longer than its area").toBeGreaterThan(100);
        expect(await overflow(page, `[data-slot='${overlay}']`), "the backdrop has nothing to scroll").toBeLessThanOrEqual(0);
        expect(await overflow(page, `[data-slot='${box}']`), "the overlay's box has nothing to scroll").toBeLessThanOrEqual(0);

        // The wheel, well past the end of the content, then focus on the last control.
        await page.locator(scroll).hover();
        for (let i = 0; i < 12; i += 1) await page.mouse.wheel(0, 600);
        await expect.poll(() => page.locator(scroll).evaluate((e) => e.scrollHeight - e.clientHeight - e.scrollTop)).toBeLessThanOrEqual(1);
        expect(await tops()).toEqual(before);
        const last = page.locator(`${scroll} input`).last();
        if (await last.count()) await last.focus();
        expect(await tops()).toEqual(before);
      });
    }
  }
}
