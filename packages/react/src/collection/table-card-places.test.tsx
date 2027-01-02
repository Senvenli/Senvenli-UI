import * as React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, Table, type TableColumn } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
const stubViewport = (widthRem: number) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: /(\d+)rem/.test(query) ? Number(/(\d+)rem/.exec(query)![1]) <= widthRem : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
beforeEach(() => stubViewport(30));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Order = { id: string; name: string; total: string; state: string; date: string | null; items: number; note: string; city: string };
const ROWS: Order[] = [
  { id: "1", name: "Ada", total: "$12", state: "Paid", date: "May 1", items: 0, note: "Fragile", city: "London" },
  { id: "2", name: "Grace", total: "$9", state: "", date: null, items: 2, note: "", city: "Oslo" },
];
const COLUMNS: TableColumn<Order>[] = [
  { key: "name", header: "Customer", isRowHeader: true },
  { key: "total", header: "Total", align: "end", cardPlace: "end" },
  { key: "date", header: "Date", cardPlace: "meta" },
  { key: "items", header: "Items", cardPlace: "meta" },
  { key: "state", header: "Status", cardPlace: "status" },
  { key: "note", header: "Note", cardPlace: "text" },
  { key: "city", header: "City" },
];
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const slot = (card: HTMLElement, name: string) => card.querySelector(`[data-slot='table-card-${name}']`);
const cards = () => within(screen.getByRole("grid", { name: "Orders" })).getAllByRole("row");

describe("Table cardPlace", () => {
  it("puts each column in its place, named for screen readers, and leaves the others as label–value lines", () => {
    show(<Table aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    const card = cards()[0]!;
    expect(slot(card, "title")!.textContent).toBe("Ada");
    expect(slot(card, "end")!.textContent).toBe("Total: $12");
    expect(slot(card, "meta")!.textContent).toBe("Status: PaidDate: May 1 · Items: 0");
    expect(slot(card, "text")!.textContent).toBe("Note: Fragile");
    expect([...card.querySelectorAll("dt")].map((dt) => dt.textContent)).toEqual(["City"]);
  });

  it("wraps a long name instead of cutting it", () => {
    show(<Table aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    expect(slot(cards()[0]!, "title")!.className).not.toMatch(/truncate|line-clamp/);
  });

  it("leaves no dot, badge or line behind for an empty value", () => {
    show(<Table aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    const card = cards()[1]!;
    expect(slot(card, "status")).toBeNull();
    expect(slot(card, "meta")!.textContent).toBe("Items: 2");
    expect(slot(card, "text")).toBeNull();
  });

  it("shows a column's description with its value", () => {
    const columns: TableColumn<Order>[] = [COLUMNS[0]!, { ...COLUMNS[1]!, description: () => "Cash" }, { ...COLUMNS[4]!, description: () => "today" }];
    show(<Table aria-label="Orders" columns={columns} rows={ROWS} collapseBelow="md" />);
    expect(slot(cards()[0]!, "end")!.textContent).toBe("Total: $12Cash");
    expect(slot(cards()[0]!, "meta")!.textContent).toBe("Status: Paidtoday");
  });

  it("without a place the card stays as it was", () => {
    show(<Table aria-label="Orders" columns={COLUMNS.map(({ cardPlace: _, ...column }) => column)} rows={ROWS} collapseBelow="md" />);
    const card = cards()[0]!;
    expect(slot(card, "title")!.className).toContain("truncate");
    expect(slot(card, "meta")).toBeNull();
    expect(card.querySelectorAll("dt")).toHaveLength(6);
  });

  it("does nothing to the table, to the row header, or beside renderCollapsedRow", () => {
    show(<Table aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" renderCollapsedRow={(row) => row.city} />);
    expect(slot(cards()[0]!, "end")).toBeNull();
    cleanup();
    show(<Table aria-label="Orders" columns={[{ ...COLUMNS[0]!, cardPlace: "meta" }, COLUMNS[6]!]} rows={ROWS} collapseBelow="md" />);
    expect(slot(cards()[0]!, "title")!.textContent).toBe("Ada");
    expect(slot(cards()[0]!, "meta")).toBeNull();
    cleanup();
    stubViewport(60);
    show(<Table aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    expect(screen.getByRole("columnheader", { name: "Total" })).toBeTruthy();
    expect(screen.queryByText("Total:")).toBeNull();
  });

  it("works in DataTable", () => {
    show(<DataTable aria-label="Orders" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    expect(slot(cards()[0]!, "end")!.textContent).toBe("Total: $12");
  });
});
