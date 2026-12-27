import { expect, test } from "@playwright/test";

/**
 * What a finger hits around the small buttons, in a real browser with touch: the invisible area belongs to its own
 * button, no two areas share a point, and with a mouse there is none. fixtures/touch-areas.tsx.
 */
const BUTTONS = "[data-slot='tag-remove'], [data-slot='theme-switcher-option']";

/** The slot and place in order of the button under a point next to each button. */
const hits = (offsets: { tag: [number, number][]; theme: [number, number][] }) => ({ offsets, selector: BUTTONS });
type Probe = ReturnType<typeof hits>;
const probe = ({ offsets, selector }: Probe) => {
  const buttons = [...document.querySelectorAll(selector)];
  return buttons.flatMap((button) => {
    const box = button.getBoundingClientRect();
    const list = button.getAttribute("data-slot") === "tag-remove" ? offsets.tag : offsets.theme;
    return list.map(([x, y]) => document.elementFromPoint(box.x + box.width / 2 + x, box.y + box.height / 2 + y)?.closest(selector) === button);
  });
};
// Just inside 44 x 30px around a tag's cross (29px to the label's side), and 30 x 44px around a theme button.
const INSIDE = hits({ tag: [[14, 0], [-28, 0], [0, 14], [0, -14]], theme: [[14, 0], [-14, 0], [0, 21], [0, -21]] });
// Just outside the buttons themselves. A box holds its left edge and not its right one, hence 15 and 14.
const AROUND = hits({ tag: [[9, 0], [-28, 0], [0, 14], [0, -14]], theme: [[14, 0], [-15, 0], [0, 21], [0, -21]] });

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("the area around every button is its own", async ({ page }) => {
    await page.goto("/?fixture=touch-areas&locale=en");
    await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
    const rows = await page.locator("[data-slot='tag']").evaluateAll((tags) => new Set(tags.map((tag) => Math.round(tag.getBoundingClientRect().top))).size);
    expect(rows).toBeGreaterThan(1);
    const result = await page.evaluate(probe, INSIDE);
    expect(result.length).toBe((9 + 3) * 4);
    expect(result.every(Boolean)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

test("with a mouse there is no area around them", async ({ page }) => {
  await page.goto("/?fixture=touch-areas&locale=en");
  await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
  expect((await page.evaluate(probe, AROUND)).some(Boolean)).toBe(false);
});
