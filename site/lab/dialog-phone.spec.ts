import { expect, test, type Page } from "@playwright/test";

/**
 * A dialog with fields fills a phone's screen, and turning the phone (its width crosses 640px) keeps what was typed,
 * the focus and the scroll position. Only a real browser can tell: jsdom has no layout. fixtures/dialog-phone.tsx.
 */
const PHONE = { width: 390, height: 844 };
const TURNED = { width: 844, height: 390 };
const modal = (page: Page) => page.locator("[data-slot='dialog-modal']").first();

async function open(page: Page, name: string, locale = "en") {
  await page.setViewportSize(PHONE);
  await page.goto(`/?fixture=dialog-phone&name=${name}&locale=${locale}`);
  await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
  await modal(page).waitFor();
}

for (const locale of ["en", "ar"]) {
  test(`form ${locale}: the whole phone, title on top, actions at the bottom`, async ({ page }) => {
    await open(page, "form", locale);
    expect(await modal(page).boundingBox()).toEqual({ x: 0, y: 0, ...PHONE });
    expect((await page.locator("[data-slot='dialog-header']").boundingBox())!.y).toBe(0);
    const footer = (await page.locator("[data-slot='dialog-footer']").boundingBox())!;
    expect(Math.round(footer.y + footer.height)).toBe(PHONE.height);
  });
}

test("a dialog without fields stays a box", async ({ page }) => {
  await open(page, "text");
  const box = (await modal(page).boundingBox())!;
  expect(box.x).toBeGreaterThan(0);
  expect(box.height).toBeLessThan(400);
});

test("turning the phone keeps the text, the focus and the scroll position", async ({ page }) => {
  await open(page, "form");
  const field = page.getByRole("textbox", { name: "Name 6", exact: true });
  await field.fill("Demo Studio");
  const body = page.locator("[data-slot='dialog-body']");
  // A mark on the element itself: a dialog built again would lose it.
  await field.evaluate((element) => element.setAttribute("data-mark", "same"));
  await body.evaluate((element) => { element.scrollTop = 200; });

  await page.setViewportSize(TURNED);
  await expect.poll(async () => (await modal(page).boundingBox())!.x).toBeGreaterThan(0);
  await expect(field).toHaveAttribute("data-mark", "same");
  await expect(field).toHaveValue("Demo Studio");
  await expect(field).toBeFocused();
  expect(await body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  await page.setViewportSize(PHONE);
  await expect.poll(async () => (await modal(page).boundingBox())!.x).toBe(0);
  await expect(field).toHaveAttribute("data-mark", "same");
  await expect(field).toHaveValue("Demo Studio");
  await expect(field).toBeFocused();
});

test("fields that load later: a box stays a box, and phoneLayout fullscreen is full from the start", async ({ page }) => {
  await open(page, "late");
  await page.getByRole("textbox", { name: "Name 1", exact: true }).waitFor();
  expect((await modal(page).boundingBox())!.x).toBeGreaterThan(0);

  await open(page, "late-fullscreen");
  expect(await modal(page).boundingBox()).toEqual({ x: 0, y: 0, ...PHONE });
  await page.getByRole("textbox", { name: "Name 1", exact: true }).waitFor();
  expect(await modal(page).boundingBox()).toEqual({ x: 0, y: 0, ...PHONE });
  // The focus is still inside the dialog.
  expect(await modal(page).evaluate((element) => element.contains(document.activeElement))).toBe(true);
});

test("a question over the form is a small box", async ({ page }) => {
  await open(page, "question");
  const question = (await page.locator("[data-slot='dialog-modal']", { has: page.getByRole("alertdialog") }).boundingBox())!;
  expect(question.x).toBeGreaterThan(0);
  expect(question.height).toBeLessThan(400);
});
