import { expect, test, type Page } from "@playwright/test";

/** Small faults only a real browser shows, as jsdom has no layout. fixtures/small-parts.tsx. */
async function open(page: Page, name: string, locale = "en") {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/?fixture=small-parts&name=${name}&locale=${locale}`);
  await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
}

for (const locale of ["en", "ar"]) {
  test(`tabs drawn again at the start open with the chosen tab in view, ${locale}`, async ({ page }) => {
    await open(page, "tabs", locale);
    await expect(page.locator("[role='tabpanel']:not([inert])")).toContainText("Payments 5");
    await expect.poll(async () => {
      const row = (await page.getByRole("tablist").boundingBox())!;
      const tab = (await page.getByRole("tab", { name: "Payments" }).boundingBox())!;
      return tab.x >= row.x && tab.x + tab.width <= row.x + row.width;
    }).toBe(true);
  });
}

test("a text area of one row is one line high and grows with its text", async ({ page }) => {
  await open(page, "one-line");
  const field = page.getByRole("textbox");
  const line = await field.evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
  const height = () => field.evaluate((e) => e.getBoundingClientRect().height);
  expect(await height()).toBeCloseTo(line, 0);
  await field.fill("one\ntwo\nthree");
  await expect.poll(height).toBeCloseTo(line * 3, 0);
  await field.fill("");
  await expect.poll(height).toBeCloseTo(line, 0);
});

test("a text area of two rows stays two lines high", async ({ page }) => {
  await open(page, "two-lines");
  const [height, line] = await page.getByRole("textbox").evaluate((e) => [e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).lineHeight)]);
  expect(height).toBeCloseTo(line! * 2, 0);
});

test("a phone number as a title reads in its own order on an Arabic page", async ({ page }) => {
  await open(page, "number", "ar");
  const [plus, last] = await page.locator("[data-slot='list-item-title']").evaluate((title) => {
    const text = title.firstChild!;
    const at = (index: number) => {
      const range = document.createRange();
      range.setStart(text, index);
      range.setEnd(text, index + 1);
      return range.getBoundingClientRect().left;
    };
    return [at(0), at(text.textContent!.length - 1)];
  });
  expect(plus).toBeLessThan(last!);
});
