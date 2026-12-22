import * as React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableView } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Order = { id: string; code: string; status: string };
const ORDERS: Order[] = Array.from({ length: 30 }, (_, index) => ({ id: `o${index}`, code: `ORD-${100 + index}`, status: index % 2 ? "open" : "closed" }));
const COLUMNS: DataTableColumn<Order>[] = [
  { key: "code", header: "Order", isSortable: true, isRowHeader: true },
  { key: "status", header: "Status" },
];
const FILTERS = [{ key: "status", label: "Status", options: [{ id: "open", label: "open" }, { id: "closed", label: "closed" }] }];
const VIEW: DataTableView = { page: 1, search: "", filters: {}, pageSize: 10 };

function table(view: DataTableView, queryKey?: string) {
  const shared = {
    "aria-label": "Orders", columns: COLUMNS, filters: FILTERS, view, onViewChange: () => {}, pageSizeOptions: [10, 20],
    bulkActions: [{ id: "archive", label: "Archive", onAction: vi.fn() }],
  };
  return (
    <DesignSystemProvider locale="en">
      {queryKey === undefined ? <DataTable {...shared} rows={ORDERS} /> : <DataTable {...shared} queryKey={queryKey} query={async () => ({ rows: ORDERS.slice(0, 10), total: 30 })} />}
    </DesignSystemProvider>
  );
}
const bar = () => document.querySelector("[data-slot='bulk-bar']");
const pickFirst = () => fireEvent.click(document.querySelector("[role='row'] [role='rowheader']")!.closest("[role='row']")!.querySelector("input[type='checkbox']")!);

describe("DataTable selection and the list it belongs to", { timeout: 20_000 }, () => {
  it.each<[string, Partial<DataTableView>]>([
    ["the search", { search: "ORD-1" }],
    ["a filter", { filters: { status: ["open"] } }],
    ["the page size", { pageSize: 20 }],
  ])("%s changes: the selection clears", (_, change) => {
    const { rerender } = render(table(VIEW));
    pickFirst();
    expect(bar()).not.toBeNull();
    rerender(table({ ...VIEW, ...change }));
    expect(bar()).toBeNull();
    // Going back does not bring it back.
    rerender(table(VIEW));
    expect(bar()).toBeNull();
  });

  it.each<[string, Partial<DataTableView>]>([
    ["the page", { page: 2 }],
    ["the sort", { sort: { column: "code", direction: "descending" } }],
    ["a filter emptied that was never set", { filters: { status: [] } }],
  ])("%s changes: the selection stays", (_, change) => {
    const { rerender } = render(table(VIEW));
    pickFirst();
    rerender(table({ ...VIEW, ...change }));
    expect(bar()).not.toBeNull();
  });

  it("a new queryKey clears it", async () => {
    const { rerender } = render(table(VIEW, "north"));
    await act(async () => {});
    pickFirst();
    expect(bar()).not.toBeNull();
    await act(async () => rerender(table(VIEW, "south")));
    expect(bar()).toBeNull();
  });
});
