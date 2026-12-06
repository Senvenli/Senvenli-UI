import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Tab, TabList, TabPanel, Tabs } from "./index";

// Tabs justify="center" (MUI centered, Mantine justify): the tabs centred in a full-width row, by auto margins that
// fall to 0 when the tabs overflow, so the row then starts at its start edge and scrolls. Tab aria-label names a tab
// whose label is not enough ("Revenue, locked").

afterEach(cleanup);

const ITEMS = ["Summary", "Revenue", "Fleet"].map((label) => ({ id: label.toLowerCase(), label, panel: <p>{label} panel</p> }));

function withProvider(ui: React.ReactElement) {
  return render(<DesignSystemProvider locale="en-GB" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
}

const classes = (element: Element) => (element.getAttribute("class") ?? "").split(/\s+/);

describe("Tabs justify", () => {
  it("start by default: no centring", () => {
    withProvider(<Tabs items={ITEMS} aria-label="Report" />);
    const row = screen.getByRole("tablist");
    expect(row.hasAttribute("data-justify")).toBe(false);
    expect(classes(row)).not.toContain("[&>:first-child]:ms-auto");
  });

  it("center: auto margins on the first and last tab (they fall to 0 on overflow), not justify-content", () => {
    withProvider(<Tabs items={ITEMS} aria-label="Report" justify="center" />);
    const row = screen.getByRole("tablist");
    expect(row.getAttribute("data-justify")).toBe("center");
    expect(classes(row)).toEqual(expect.arrayContaining(["[&>:first-child]:ms-auto", "[&>:last-child]:me-auto"]));
    expect(row.className).not.toMatch(/justify-center|justify-content/);
    // The row keeps its full-width rule and its sideways scroll.
    expect(classes(row)).toEqual(expect.arrayContaining(["border-b", "overflow-x-auto"]));
  });

  it("composed: TabList justify, or the Tabs default", () => {
    withProvider(
      <Tabs aria-label="Report">
        <TabList aria-label="Report" justify="center">
          <Tab id="a">Summary</Tab>
          <Tab id="b">Revenue</Tab>
        </TabList>
        <TabPanel id="a">A</TabPanel>
        <TabPanel id="b">B</TabPanel>
      </Tabs>,
    );
    expect(screen.getByRole("tablist").getAttribute("data-justify")).toBe("center");
    cleanup();
    withProvider(
      <Tabs justify="center">
        <TabList aria-label="Report">
          <Tab id="a">Summary</Tab>
        </TabList>
        <TabPanel id="a">A</TabPanel>
      </Tabs>,
    );
    expect(screen.getByRole("tablist").getAttribute("data-justify")).toBe("center");
  });

  it("vertical tabs ignore it", () => {
    withProvider(<Tabs items={ITEMS} aria-label="Settings" orientation="vertical" justify="center" />);
    expect(screen.getByRole("tablist").hasAttribute("data-justify")).toBe(false);
  });
});

describe("Tab aria-label", () => {
  it("names the tab when given (composed and items); the label names it otherwise", () => {
    withProvider(
      <Tabs aria-label="Report">
        <TabList aria-label="Report">
          <Tab id="a">Summary</Tab>
          <Tab id="b" aria-label="Revenue, locked" isDisabled>Revenue</Tab>
        </TabList>
        <TabPanel id="a">A</TabPanel>
        <TabPanel id="b">B</TabPanel>
      </Tabs>,
    );
    expect(screen.getByRole("tab", { name: "Revenue, locked" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Summary" })).toBeTruthy();
    cleanup();
    withProvider(<Tabs aria-label="Report" items={[...ITEMS.slice(0, 2), { id: "fleet", label: "Fleet", "aria-label": "Fleet, locked", panel: <p>Fleet</p> }]} />);
    expect(screen.getByRole("tab", { name: "Fleet, locked" })).toBeTruthy();
  });
});
