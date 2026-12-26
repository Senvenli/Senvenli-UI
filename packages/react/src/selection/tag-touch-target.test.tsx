import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeSwitcher } from "../action/index";
import { DesignSystemProvider } from "../provider";
import { TagGroup } from "./index";

afterEach(cleanup);
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const ITEMS = [{ id: "a", label: "Automatic" }, { id: "b", label: "Blue" }];

describe("Hit areas of a tag's remove button and the theme buttons", () => {
  it("the remove button has an invisible area for touch only, and a press on it removes the tag", () => {
    const onRemove = vi.fn();
    show(<TagGroup label="Filters" items={ITEMS} onRemove={onRemove} />);
    const button = screen.getByRole("button", { name: "Remove Automatic" });
    const area = button.querySelector<HTMLElement>("[data-slot='tag-remove-touch-target']")!;
    expect(area.getAttribute("aria-hidden")).toBe("true");
    expect(area.className.split(/\s+/).slice(0, 2)).toEqual(["hidden", "pointer-coarse:block"]);
    expect(area.className).not.toMatch(/(^|\s|:)(bg|border|ring|shadow)-/);
    // The button itself keeps its 16px.
    expect(button.className).toContain("size-4");
    expect(button.className.split(/\s+/)).toContain("relative");
    fireEvent.click(area);
    expect(onRemove).toHaveBeenCalledWith(["a"]);
  });

  it("tags that cannot be removed have none", () => {
    show(<TagGroup label="Features" items={ITEMS} />);
    expect(document.querySelector("[data-slot='tag-remove-touch-target']")).toBeNull();
  });

  it("each theme button has one too, and keeps its name and size", () => {
    show(<ThemeSwitcher />);
    const options = document.querySelectorAll<HTMLElement>("[data-slot='theme-switcher-option']");
    expect(options).toHaveLength(3);
    for (const option of options) {
      expect(option.querySelector("[data-slot='theme-switcher-touch-target']")!.getAttribute("aria-hidden")).toBe("true");
      expect(option.className).toContain("size-7");
      expect(option.getAttribute("aria-label")).toBeTruthy();
      expect(option.textContent).toBe("");
    }
  });
});
