import { describe, expect, it } from "vitest";
import { isFileHref } from "../src/lib/file-href";

describe("isFileHref", () => {
  it("names the twins, llms.txt and the schemas as files", () => {
    for (const href of ["/docs/components/button.md", "/docs/components/button.json", "/docs/theming.md", "/llms.txt", "/schema/component.full.json", "/docs/components/span-chart.md?raw#top"]) {
      expect(isFileHref(href), href).toBe(true);
    }
  });

  it("leaves pages to the router", () => {
    for (const href of ["/", "/docs/components/button", "/docs/theming", "/create", "/docs/components/button#examples", "/search?q=readme.md"]) {
      expect(isFileHref(href), href).toBe(false);
    }
  });
});
