import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Tabs } from "./index";

// Tabs overflow: a row with more tabs than fit scrolls sideways with the scrollbar hidden, fades at an edge with more
// tabs past it, keeps the selected tab in view clear of the fade, never snaps and never becomes a select.

afterEach(cleanup);

const TABS = ["Summary", "Revenue", "Fleet", "Customers", "Damage", "Payments"].map((label) => ({
  id: label.toLowerCase(),
  label,
  panel: <p>{label} panel</p>,
}));

function inLocale(ui: React.ReactElement, dir?: "rtl") {
  return render(
    <div dir={dir}>
      <DesignSystemProvider locale={dir ? "ar" : "en-GB"} navigate={vi.fn()}>{ui}</DesignSystemProvider>
    </div>,
  );
}

/** Gives the row a layout jsdom does not have: its visible width, its content width and where it is scrolled to. */
function layout(row: HTMLElement, { client, scroll, left = 0 }: { client: number; scroll: number; left?: number }) {
  Object.defineProperty(row, "clientWidth", { configurable: true, value: client });
  Object.defineProperty(row, "scrollWidth", { configurable: true, value: scroll });
  row.scrollLeft = left;
  fireEvent.scroll(row);
}

const classes = (element: Element) => (element.getAttribute("class") ?? "").split(/\s+/);

describe("Tabs overflow", () => {
  it("hides the scrollbar, scrolls sideways, does not snap and stays a tab list", () => {
    inLocale(<Tabs items={TABS} aria-label="Report" />);
    const row = screen.getByRole("tablist");
    expect(classes(row)).toEqual(expect.arrayContaining(["overflow-x-auto", "[scrollbar-width:none]", "[&::-webkit-scrollbar]:hidden"]));
    expect(row.className).not.toMatch(/snap/);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getAllByRole("tab")).toHaveLength(6);
  });

  it("no overflow: no fade", () => {
    inLocale(<Tabs items={TABS} aria-label="Report" />);
    const row = screen.getByRole("tablist");
    layout(row, { client: 600, scroll: 600 });
    expect(row.hasAttribute("data-overflow-start")).toBe(false);
    expect(row.hasAttribute("data-overflow-end")).toBe(false);
    expect(row.className).not.toMatch(/mask-image/);
  });

  it("at the start: the end fades; scrolled to the middle: both; at the end: the start", () => {
    inLocale(<Tabs items={TABS} aria-label="Report" />);
    const row = screen.getByRole("tablist");
    layout(row, { client: 300, scroll: 700 });
    expect(row.hasAttribute("data-overflow-start")).toBe(false);
    expect(row.hasAttribute("data-overflow-end")).toBe(true);
    expect(row.className).toMatch(/mask-image/);
    expect(row.style.getPropertyValue("--tabs-fade-start")).toBe("0px");
    expect(row.style.getPropertyValue("--tabs-fade-end")).toBe("24px");
    layout(row, { client: 300, scroll: 700, left: 200 });
    expect(row.hasAttribute("data-overflow-start")).toBe(true);
    expect(row.hasAttribute("data-overflow-end")).toBe(true);
    layout(row, { client: 300, scroll: 700, left: 400 });
    expect(row.hasAttribute("data-overflow-start")).toBe(true);
    expect(row.hasAttribute("data-overflow-end")).toBe(false);
    expect(row.style.getPropertyValue("--tabs-fade-start")).toBe("24px");
    expect(row.style.getPropertyValue("--tabs-fade-end")).toBe("0px");
  });

  it("right to left: the edges are read in reading order (scrollLeft runs negative) and the mask runs to the left", () => {
    inLocale(<Tabs items={TABS} aria-label="Report" />, "rtl");
    const row = screen.getByRole("tablist");
    layout(row, { client: 300, scroll: 700, left: -400 });
    expect(row.hasAttribute("data-overflow-start")).toBe(true);
    expect(row.hasAttribute("data-overflow-end")).toBe(false);
    expect(row.className).toMatch(/rtl:\[mask-image:linear-gradient\(to_left/);
  });

  it("the selected tab is scrolled into view clear of the fade, when the row overflows", () => {
    inLocale(<Tabs items={TABS} aria-label="Report" defaultSelectedKey="summary" />);
    const row = screen.getByRole("tablist");
    layout(row, { client: 200, scroll: 700 });
    const damage = screen.getByRole("tab", { name: "Damage" });
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue({ left: 0, right: 200 } as DOMRect);
    vi.spyOn(damage, "getBoundingClientRect").mockReturnValue({ left: 260, right: 360 } as DOMRect);
    fireEvent.click(damage);
    // 160 to bring its end to the row's end, plus the fade's 24px (Payments comes after it).
    expect(row.scrollLeft).toBe(184);
  });

  it("vertical tabs neither fade nor measure", () => {
    inLocale(<Tabs items={TABS} aria-label="Settings" orientation="vertical" />);
    const row = screen.getByRole("tablist");
    layout(row, { client: 100, scroll: 700 });
    expect(row.hasAttribute("data-overflow-end")).toBe(false);
    expect(row.className).not.toMatch(/mask-image/);
  });
});
