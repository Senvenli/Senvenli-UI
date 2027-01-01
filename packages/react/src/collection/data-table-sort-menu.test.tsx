import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableView } from "./index";

/** While the rows are cards there are no headers to sort by: the toolbar has a Sort menu. */

type Row = { id: string; code: string; total: number; note: string };
const ROWS: Row[] = [
  { id: "a", code: "ITM-2", total: 30, note: "x" },
  { id: "b", code: "ITM-3", total: 10, note: "y" },
  { id: "c", code: "ITM-1", total: 20, note: "z" },
];
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "code", header: "Item", isRowHeader: true, isSortable: true },
  { key: "total", header: "Total", isSortable: true },
  { key: "note", header: "Note" },
];

function screenWidth(width: number) {
  vi.stubGlobal("matchMedia", (query: string) => {
    const from = /width >= (\d+)rem/.exec(query);
    return {
      matches: from ? width >= Number(from[1]) * 16 : width <= Number(/max-width:\s*(\d+)px/.exec(query)?.[1] ?? Infinity),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
}
beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const onViewChange = vi.fn();
function table(columns: DataTableColumn<Row>[] = COLUMNS, defaultView?: Partial<DataTableView>, showSearch = true) {
  onViewChange.mockClear();
  render(
    <DesignSystemProvider locale="en-US">
      <DataTable aria-label="Items" columns={columns} rows={ROWS} collapseBelow="md" defaultView={defaultView} showSearch={showSearch} onViewChange={onViewChange} />
    </DesignSystemProvider>,
  );
}
const cards = () => screen.getAllByRole("row").map((row) => /ITM-\d/.exec(row.textContent ?? "")?.[0]);
const sortButton = () => screen.queryByRole("button", { name: /^Sort/ });

describe("DataTable Sort menu", { timeout: 20_000 }, () => {
  it("offers every sortable column in both directions, and sorts the cards", async () => {
    screenWidth(390);
    table();
    fireEvent.click(sortButton()!);
    const menu = await screen.findByRole("menu", { name: "Sort" });
    expect(within(menu).getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual(["Item, ascending", "Item, descending", "Total, ascending", "Total, descending"]);
    fireEvent.click(within(menu).getByRole("menuitemradio", { name: "Total, descending" }));
    await waitFor(() => expect(cards()).toEqual(["ITM-2", "ITM-1", "ITM-3"]));
    expect(onViewChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, sort: { column: "total", direction: "descending" } }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Sort: Total" })).toBeTruthy());
  });

  it("marks the current order, and choosing it again changes nothing", async () => {
    screenWidth(390);
    table(COLUMNS, { sort: { column: "code", direction: "ascending" } });
    expect(cards()).toEqual(["ITM-1", "ITM-2", "ITM-3"]);
    fireEvent.click(screen.getByRole("button", { name: "Sort: Item" }));
    const item = within(await screen.findByRole("menu")).getByRole("menuitemradio", { name: "Item, ascending" });
    expect(item.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(item);
    expect(onViewChange).not.toHaveBeenCalled();
  });

  it("is not there while the headers are, nor without a sortable column", () => {
    screenWidth(1024);
    table();
    expect(sortButton()).toBeNull();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    cleanup();
    screenWidth(390);
    table(COLUMNS.map((column) => ({ ...column, isSortable: false })));
    expect(sortButton()).toBeNull();
  });

  it("brings the toolbar with it when nothing else needs one", () => {
    screenWidth(390);
    table(COLUMNS, undefined, false);
    expect(screen.getByRole("toolbar")).toBeTruthy();
    expect(sortButton()).not.toBeNull();
  });
});
