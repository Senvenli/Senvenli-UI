import { expect, test } from "@playwright/test";

/**
 * A control keeps its visually hidden input inside itself, wherever an app puts it. Otherwise the input is placed
 * against a far ancestor: that one gets something to scroll, and ticking a box low in a long dialog scrolls the whole
 * dialog out of view. The page is fixtures/hidden-inputs.tsx, a dialog that gives no control any help. Only a real
 * browser can tell: jsdom has no layout. For our own Dialog and Drawer see overlay-scroll.spec.ts.
 */
const EXAMPLES = [
  "checkbox/group", "checkbox/single", "radio/billing", "radio/plans", "switch/setting", "table/selection", "grid-list/selection",
  "file-upload/drop-zone", "file-upload/trigger", "slider/range", "select/status", "select/multiple-states", "combobox/customer",
  "date-picker/delivery-date", "time-field/opening-time", "color-picker/with-alpha", "image-cropper/cover",
];
/** The controls people press by their label or row, where the browser then focuses the hidden input. */
const PRESSED = "[data-slot='checkbox'], [data-slot='radio'], [data-slot='switch'], [data-slot='selection-checkbox']";

for (const example of EXAMPLES) {
  for (const locale of ["en", "ar"]) {
    test(`${example} ${locale}: nothing behind the control scrolls`, async ({ page }) => {
      await page.goto(`/?fixture=hidden-inputs&name=${example}&locale=${locale}`);
      await page.locator("body[data-lab-ready]").waitFor({ state: "attached" });
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      const overlay = page.getByTestId("overlay");
      const control = page.getByTestId("control");
      const scrolled = () => overlay.evaluate((e) => ({ top: e.scrollTop, left: e.scrollLeft }));
      const top = async () => Math.round((await page.getByTestId("box").boundingBox())!.y);
      const before = await top();

      expect(await page.getByTestId("scroller").evaluate((e) => e.scrollHeight - e.clientHeight), "the form is long").toBeGreaterThan(1000);
      expect(await overlay.evaluate((e) => ({ x: e.scrollWidth - e.clientWidth, y: e.scrollHeight - e.clientHeight })), "the overlay has nothing to scroll").toEqual({ x: 0, y: 0 });

      // Focus lands on each control in turn, as with Tab.
      const focused = await control.evaluate((element) => {
        const fields = [...element.querySelectorAll<HTMLElement>("input, button, select, textarea, [tabindex='0']")].filter((e) => !e.closest("[aria-hidden='true']"));
        fields.forEach((field) => field.focus());
        return fields.length;
      });
      expect(focused).toBeGreaterThan(0);
      expect(await scrolled()).toEqual({ top: 0, left: 0 });

      const pressed = control.locator(PRESSED);
      if (await pressed.count()) {
        await pressed.last().click();
        await expect(pressed.last().locator("input")).toBeFocused();
        expect(await scrolled()).toEqual({ top: 0, left: 0 });
      }
      expect(await top()).toBe(before);
    });
  }
}
