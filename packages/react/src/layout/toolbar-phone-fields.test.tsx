import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../action/index";
import { DataTable } from "../collection/index";
import { DesignSystemProvider } from "../provider";
import { Toolbar } from "./index";

afterEach(cleanup);

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const table = (labels: "inline" | "above") => (
  <DataTable
    aria-label="Items"
    labels={labels}
    columns={[{ key: "name", header: "Name", isRowHeader: true, value: (row: { name: string }) => row.name }]}
    rows={[{ name: "Mercury" }]}
    rowKey={(row) => row.name}
    filters={[
      { key: "state", label: "State", selectionMode: "single", options: [{ id: "open", label: "Open" }] },
      { key: "day", label: "Day", type: "dateRange" },
    ]}
  />
);
/** jsdom has no media queries: the phone rules are checked by the class names that carry them and what they select. */
const phoneRules = () => screen.getByRole("toolbar").className.split(" ").filter((rule) => rule.startsWith("max-sm:"));

describe("a toolbar on a phone", () => {
  it("labels above: every filter is a button the full-width rules select, inside a field", () => {
    show(table("above"));
    expect(phoneRules()).toContain("max-sm:[&_[data-variant=field]:not([data-icon-only])]:w-full");
    expect(phoneRules()).toContain("max-sm:[&>*:not(button,a)]:w-full");
    const triggers = screen.getByRole("toolbar").querySelectorAll("[data-variant=field]:not([data-icon-only])");
    expect(triggers).toHaveLength(2);
    for (const trigger of triggers) {
      expect(trigger.parentElement).not.toBe(screen.getByRole("toolbar"));
      expect(trigger.querySelector(":scope > [data-slot=button-content] [data-slot=button-value-frame]")).not.toBeNull();
    }
  });

  it("labels above: buttons of their own share a row and fill it; an icon-only one keeps its width", () => {
    show(<Toolbar aria-label="Tools" labels="above"><Button>Export</Button><Button iconOnly iconBefore="settings" aria-label="Columns" /></Toolbar>);
    expect(phoneRules()).toContain("max-sm:[&>:is(button,a):not([data-icon-only])]:flex-1");
    expect(phoneRules()).toContain("max-sm:[&>:is(button,a):not([data-icon-only])]:min-w-max");
    const filled = screen.getByRole("toolbar").querySelectorAll(":scope > :is(button,a):not([data-icon-only])");
    expect([...filled].map((button) => button.textContent)).toEqual(["Export"]);
  });

  it("inline labels keep their layout", () => {
    show(<Toolbar aria-label="Tools"><button type="button">Export</button></Toolbar>);
    expect(phoneRules()).toEqual([]);
  });

  it.each(["inline", "above"] as const)("a table's search is full width without collapseBelow too (%s)", (labels) => {
    show(table(labels));
    expect(document.querySelector("[data-slot=data-table-search]")!.className.split(" ")).toContain("max-sm:w-full");
  });
});
