import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Toolbar } from "../layout/toolbar";
import { DataTable, type DataTableColumn, type DataTableFilter } from "./index";

type Row = { id: string; code: string; state: string; at: string };
const STATES = ["open", "held", "done"];
const ROWS: Row[] = Array.from({ length: 9 }, (_, index) => ({ id: `r${index}`, code: `ITM-${100 + index}`, state: STATES[index % 3]!, at: `2026-03-0${index + 1}` }));
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "code", header: "Item", isRowHeader: true },
  { key: "state", header: "State", isHideable: true },
];
const OPTIONS = STATES.map((id) => ({ id, label: id[0]!.toUpperCase() + id.slice(1) }));
const FILTERS: DataTableFilter[] = [
  { key: "state", label: "State", selectionMode: "single", options: OPTIONS },
  { key: "tags", label: "Tags", options: OPTIONS },
  { key: "at", label: "Received", type: "dateRange" },
];

function inProvider(ui: React.ReactElement) {
  render(<DesignSystemProvider locale="en-US">{ui}</DesignSystemProvider>);
}

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

describe("DataTable labels=above", { timeout: 20_000 }, () => {
  it("draws the search label above the box, keeping the placeholder", () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} labels="above" searchLabel="Search items" searchPlaceholder="Code" />);
    const box = screen.getByRole("searchbox", { name: "Search items" });
    expect(box.getAttribute("placeholder")).toBe("Code");
    expect(screen.getByText("Search items").closest("label")).not.toBeNull();
  });

  it("each filter has a visible label; its button names itself by label and value and shows only the value", async () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={FILTERS} labels="above" />);
    const state = screen.getByRole("button", { name: "State All" });
    expect(state.textContent).toBe("All");
    expect(screen.getByRole("button", { name: "Tags All" }).textContent).toBe("All");
    expect(screen.getByRole("button", { name: "Received All" }).textContent).toBe("All");

    fireEvent.click(state);
    fireEvent.click(within(await screen.findByRole("menu")).getByRole("menuitemradio", { name: "Held" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "State Held" }).textContent).toBe("Held"));
    expect(screen.getAllByRole("row").slice(1).every((row) => row.textContent!.includes("held"))).toBe(true);
  });

  it("a multiple-choice filter shows its one option, then a count", async () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={FILTERS} labels="above" />);
    fireEvent.click(screen.getByRole("button", { name: "Tags All" }));
    const menu = await screen.findByRole("menu");
    fireEvent.click(within(menu).getByRole("menuitemcheckbox", { name: "Open" }));
    // The multiple-choice menu stays open (the page behind it is hidden from the tree), so look past that.
    await waitFor(() => expect(screen.getByRole("button", { name: "Tags Open", hidden: true })).toBeTruthy());
    fireEvent.click(within(menu).getByRole("menuitemcheckbox", { name: "Done" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Tags 2 selected", hidden: true }).textContent).toBe("2 selected"));
  });

  it("the toolbar lines its controls up along their bottom edge; Columns stays unlabelled", () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={FILTERS} labels="above" />);
    const toolbar = screen.getByRole("toolbar");
    expect(toolbar.getAttribute("data-labels")).toBe("above");
    expect(toolbar.className).toContain("items-end");
    expect(screen.getByRole("button", { name: "Columns" }).textContent).toBe("Columns");
  });

  it("inline (the default) keeps the buttons that name themselves", () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={FILTERS} />);
    expect(screen.getByRole("button", { name: "State" }).textContent).toBe("State");
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeTruthy();
    expect(screen.queryByText("Search", { selector: "label" })).toBeNull();
    const toolbar = screen.getByRole("toolbar");
    expect(toolbar.hasAttribute("data-labels")).toBe(false);
    expect(toolbar.className).toContain("items-center");
  });
});

describe("Toolbar labels", () => {
  it("is inline by default and lines up along the bottom with labels above", () => {
    render(
      <>
        <Toolbar aria-label="One">
          <button type="button">A</button>
        </Toolbar>
        <Toolbar aria-label="Two" labels="above">
          <button type="button">B</button>
        </Toolbar>
      </>,
    );
    const [one, two] = screen.getAllByRole("toolbar");
    expect(one!.className).toContain("items-center");
    expect(two!.className).toContain("items-end");
    expect(two!.className).not.toContain("items-center");
  });
});
