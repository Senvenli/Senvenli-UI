import { describe, expect, it } from "vitest";

import { contrast } from "./color";
import { createTheme } from "./index";

describe("the selected segment (SegmentedControl, boxed Tabs, ThemeSwitcher)", () => {
  it("dark: the label reads well on it, and it is not the lightest grey on the page", () => {
    const { dark } = createTheme();
    const fill = dark["ds-background-segment-selected"]!;
    expect(contrast(dark["ds-text"]!, fill)).toBeGreaterThan(6.5);
    expect(contrast(fill, dark["ds-background-neutral"]!)).toBeGreaterThan(1.5);
    expect(contrast(fill, dark["ds-background-neutral"]!)).toBeLessThan(2);
  });
});
