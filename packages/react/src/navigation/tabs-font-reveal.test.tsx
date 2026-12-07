import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Tabs } from "./index";

// A web font that arrives after the first reveal widens the tabs while the row keeps its width; the selected tab is
// brought into view again once the fonts have loaded.

const TABS = ["Summary", "Revenue", "Fleet", "Customers", "Damage", "Payments"].map((label) => ({
  id: label.toLowerCase(),
  label,
  panel: <p>{label} panel</p>,
}));

let fonts: EventTarget;
let original: PropertyDescriptor | undefined;

beforeEach(() => {
  fonts = new EventTarget();
  original = Object.getOwnPropertyDescriptor(document, "fonts");
  Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0);
    return 0;
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (original) Object.defineProperty(document, "fonts", original);
  else delete (document as { fonts?: unknown }).fonts;
});

function setup() {
  render(
    <DesignSystemProvider locale="en-GB" navigate={vi.fn()}>
      <Tabs items={TABS} aria-label="Report" defaultSelectedKey="damage" />
    </DesignSystemProvider>,
  );
  const row = screen.getByRole("tablist");
  Object.defineProperty(row, "clientWidth", { configurable: true, value: 200 });
  Object.defineProperty(row, "scrollWidth", { configurable: true, value: 700 });
  row.scrollLeft = 0;
  fireEvent.scroll(row);
  vi.spyOn(row, "getBoundingClientRect").mockReturnValue({ left: 0, right: 200 } as DOMRect);
  return { row, damage: screen.getByRole("tab", { name: "Damage" }) };
}

describe("Tabs: fonts loading", () => {
  it("brings the selected tab into view again when the fonts finish loading", () => {
    const { row, damage } = setup();
    // The wider font has pushed Damage past the row's end.
    vi.spyOn(damage, "getBoundingClientRect").mockReturnValue({ left: 260, right: 360 } as DOMRect);
    act(() => {
      fonts.dispatchEvent(new Event("loadingdone"));
    });
    // 160 to bring its end to the row's end, plus the fade's 24px (Payments comes after it).
    expect(row.scrollLeft).toBe(184);
  });

  it("stops listening once the tabs unmount", () => {
    const { row, damage } = setup();
    vi.spyOn(damage, "getBoundingClientRect").mockReturnValue({ left: 260, right: 360 } as DOMRect);
    cleanup();
    act(() => {
      fonts.dispatchEvent(new Event("loadingdone"));
    });
    expect(row.scrollLeft).toBe(0);
  });
});
