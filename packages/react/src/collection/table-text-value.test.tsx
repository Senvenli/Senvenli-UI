import * as React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, Table, type DataTableColumn, type TableColumn } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function stubViewport(widthRem: number) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: /(\d+)rem/.test(query) ? Number(/(\d+)rem/.exec(query)![1]) <= widthRem : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

type Item = { id: string; name: string; region: string };
const ROWS: Item[] = [
  { id: "s1", name: "North depot", region: "East" },
  { id: "s2", name: "River yard", region: "West" },
];
const link = (row: Item) => <a href={`/items/${row.id}`}>{row.name}</a>;
const inProvider = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const cards = () => within(screen.getByRole("grid", { name: "Items" })).getAllByRole("row");

describe("TableColumn textValue", () => {
  it("names a card whose row header renders a link; without it the card falls back to the row id", () => {
    stubViewport(30);
    const named: TableColumn<Item>[] = [
      { key: "name", header: "Item", isRowHeader: true, render: link, textValue: (row) => row.name },
      { key: "region", header: "Region" },
    ];
    inProvider(<Table aria-label="Items" columns={named} rows={ROWS} collapseBelow="md" />);
    expect(cards().map((card) => card.getAttribute("aria-label"))).toEqual(["North depot", "River yard"]);
    expect(within(cards()[0]!).getByRole("link", { name: "North depot" })).toBeTruthy();
    cleanup();
    stubViewport(30);
    const unnamed = named.map(({ textValue: _, ...column }) => column);
    inProvider(<Table aria-label="Items" columns={unnamed} rows={ROWS} collapseBelow="md" />);
    expect(cards().map((card) => card.getAttribute("aria-label"))).toEqual(["s1", "s2"]);
  });

  it("DataTable names the card from the row header's value when textValue is left out", () => {
    stubViewport(30);
    const columns: DataTableColumn<Item>[] = [
      { key: "name", header: "Item", isRowHeader: true, render: link, value: (row) => row.name },
      { key: "region", header: "Region" },
    ];
    inProvider(<DataTable aria-label="Items" columns={columns} rows={ROWS} collapseBelow="md" />);
    expect(cards().map((card) => card.getAttribute("aria-label"))).toEqual(["North depot", "River yard"]);
  });

  it("plain-text row headers still name their cards themselves", () => {
    stubViewport(30);
    inProvider(<Table aria-label="Items" columns={[{ key: "name", header: "Item", isRowHeader: true }, { key: "region", header: "Region" }]} rows={ROWS} collapseBelow="md" />);
    expect(cards().map((card) => card.getAttribute("aria-label"))).toEqual(["North depot", "River yard"]);
  });
});
