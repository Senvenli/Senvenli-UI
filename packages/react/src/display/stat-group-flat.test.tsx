import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Stat, StatGroup } from "./index";

afterEach(cleanup);
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const BOX = /(^|\s)(bg-ds-surface-raised|shadow-ds-raised|border-e|border-b|border-ds-border|p-ds-200|px-ds-200)(\s|$)/;

describe('StatGroup variant="flat"', () => {
  it("draws a figure without surface, border, shadow or padding", () => {
    inLocale(
      <StatGroup aria-label="Month" variant="flat">
        <Stat label="Revenue" value="$2,485" />
      </StatGroup>,
    );
    expect(slot("stat").className).not.toMatch(BOX);
    expect(slot("stat").className).not.toContain("-m-ds-100");
    expect(slot("stat-value").className).toContain("text-metric-large");
    expect(slot("stat-group").getAttribute("data-variant")).toBe("flat");
  });

  it("compact and flat: the smaller figure, still no shared surface or lines", () => {
    inLocale(
      <StatGroup aria-label="Month" variant="flat" density="compact">
        <Stat label="Revenue" value="$2,485" />
      </StatGroup>,
    );
    expect(slot("stat-group-surface")).toBeNull();
    expect(slot("stat").className).not.toMatch(BOX);
    expect(slot("stat-value").className).toContain("text-metric-medium");
    expect(slot("stat-group").getAttribute("data-density")).toBe("compact");
  });

  it("keeps the label, the period, the help button, the change and its comparison", () => {
    inLocale(
      <StatGroup label="Website" variant="flat">
        <Stat label="Visitors" period="now" help="People, not visits." value="1,240" delta={{ value: "20%", direction: "up" }} comparison="vs. 1,030" />
      </StatGroup>,
    );
    expect(screen.getByRole("group", { name: "Website" })).toBe(slot("stat-group"));
    expect(slot("stat-period").textContent).toContain("now");
    expect(screen.getByRole("button", { name: "About Visitors" })).toBeTruthy();
    expect(slot("stat-delta").getAttribute("data-direction")).toBe("up");
    expect(slot("stat-comparison").textContent).toBe("vs. 1,030");
  });

  it("a pressed tile has room for its looks without moving the figure, with and without help", () => {
    const onSelectionChange = vi.fn();
    inLocale(
      <StatGroup aria-label="Metric" variant="flat" selectionMode="single" onSelectionChange={onSelectionChange}>
        <Stat id="visitors" label="Visitors" value="1,240" />
        <Stat id="views" label="Views" value="3,980" help="Pages opened." />
      </StatGroup>,
    );
    for (const tile of document.querySelectorAll("[data-slot='stat']")) {
      expect(tile.className).toContain("-m-ds-100");
      expect(tile.className).toContain("p-ds-100");
      expect(tile.className).not.toMatch(BOX);
      expect(tile.className).not.toContain("shadow-ds-overlay");
    }
    fireEvent.click(screen.getByRole("radio", { name: /Visitors/ }));
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["visitors"]);
  });

  it("a link tile stays a link", () => {
    inLocale(
      <StatGroup aria-label="Month" variant="flat">
        <Stat label="Revenue" value="$2,485" href="/reports" />
      </StatGroup>,
    );
    const link = screen.getByRole("link", { name: "Revenue $2,485" });
    expect(link.getAttribute("href")).toBe("/reports");
    expect(link.className).not.toMatch(BOX);
  });

  it('without the prop, and with "raised", the markup is the same as before', () => {
    const { container, unmount } = inLocale(
      <StatGroup aria-label="Month">
        <Stat label="Revenue" value="$2,485" />
      </StatGroup>,
    );
    const before = container.innerHTML.replace(/id="[^"]*"/g, "");
    expect(slot("stat-group").hasAttribute("data-variant")).toBe(false);
    expect(slot("stat").className).toBe("flex min-w-0 flex-col gap-ds-050 rounded-ds-large bg-ds-surface-raised p-ds-200 text-ds-text shadow-ds-raised");
    unmount();
    const raised = inLocale(
      <StatGroup aria-label="Month" variant="raised">
        <Stat label="Revenue" value="$2,485" />
      </StatGroup>,
    );
    expect(raised.container.innerHTML.replace(/id="[^"]*"/g, "")).toBe(before);
  });
});
