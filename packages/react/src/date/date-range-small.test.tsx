import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { CalendarDate } from "@internationalized/date";
import { afterEach, describe, expect, it } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DatePicker } from "./index";

// A small range picker (a toolbar, a filter row) is one line, "start – end", at the small controls' height: no
// overlines over the halves, an en dash between them, and the halves keep the names they have at the other sizes.

afterEach(cleanup);

const RANGE = { start: new CalendarDate(2026, 3, 2), end: new CalendarDate(2026, 3, 18) };

function inLocale(ui: React.ReactElement) {
  return render(<DesignSystemProvider locale="en">{ui}</DesignSystemProvider>);
}

const names = () => screen.getAllByRole("spinbutton").map((segment) => segment.getAttribute("aria-label") ?? "").join("|");

describe("DatePicker range, size small", () => {
  it("drops the overlines and puts an en dash between the halves", () => {
    const { container } = inLocale(<DatePicker selectionMode="range" label="Period" size="small" defaultValue={RANGE} />);
    expect(container.querySelectorAll('[data-slot="date-range-overline"]')).toHaveLength(0);
    const separator = container.querySelector('[data-slot="date-range-separator"]');
    expect(separator?.textContent).toBe("–");
    expect(separator?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector('[data-slot="input-group"]')?.getAttribute("data-size")).toBe("small");
  });

  it("medium and large keep the Start and End overlines and the rule between the halves", () => {
    for (const size of ["medium", "large"] as const) {
      const { container, unmount } = inLocale(<DatePicker selectionMode="range" label="Period" size={size} defaultValue={RANGE} />);
      expect(Array.from(container.querySelectorAll('[data-slot="date-range-overline"]'), (node) => node.textContent)).toEqual(["Start", "End"]);
      expect(container.querySelector('[data-slot="date-range-separator"]')?.textContent).toBe("");
      unmount();
    }
  });

  it("the halves' segments keep the same accessible names as at medium", () => {
    const { unmount } = inLocale(<DatePicker selectionMode="range" label="Period" defaultValue={RANGE} />);
    const medium = names();
    unmount();
    inLocale(<DatePicker selectionMode="range" label="Period" size="small" defaultValue={RANGE} />);
    expect(names()).toBe(medium);
    expect(screen.getByRole("group", { name: "Period" })).toBeTruthy();
  });
});

describe("DatePicker aria-label", () => {
  it("a range picker named by aria-label shows no label and keeps its name", () => {
    const { container } = inLocale(<DatePicker selectionMode="range" aria-label="Period" size="small" defaultValue={RANGE} />);
    expect(container.querySelector('[data-slot="field-label"]')).toBeNull();
    expect(screen.getByRole("group", { name: "Period" })).toBeTruthy();
    expect(screen.getAllByRole("spinbutton").length).toBeGreaterThan(0);
  });

  it("a single date picker named by aria-label shows no label and keeps its name", () => {
    const { container } = inLocale(<DatePicker aria-label="Due date" defaultValue={new CalendarDate(2026, 3, 18)} />);
    expect(container.querySelector('[data-slot="field-label"]')).toBeNull();
    expect(screen.getByRole("group", { name: "Due date" })).toBeTruthy();
  });
});
