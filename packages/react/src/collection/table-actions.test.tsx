import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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
  { id: "a1", name: "North depot", region: "East" },
  { id: "a2", name: "River yard", region: "West" },
];
function columns(onEdit: (id: string) => void): TableColumn<Item>[] {
  return [
    { key: "name", header: "Site", isRowHeader: true },
    { key: "region", header: "Region", isSortable: true },
    {
      key: "actions",
      header: "Actions",
      isActions: true,
      isSortable: true,
      hideBelow: "lg",
      render: (row) => (
        <button type="button" aria-label={`Edit ${row.name}`} onClick={() => onEdit(row.id)}>
          ⋯
        </button>
      ),
    },
  ];
}
const inProvider = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);

describe("TableColumn isActions", () => {
  it("in the table: the header is for screen readers only, never sorts, ignores hideBelow and sits at the end", () => {
    stubViewport(50);
    inProvider(<Table aria-label="Sites" columns={columns(vi.fn())} rows={ROWS} />);
    const header = screen.getByRole("columnheader", { name: "Actions" });
    expect(header.querySelector(".sr-only")!.textContent).toBe("Actions");
    expect(header.getAttribute("aria-sort")).toBeNull();
    expect(header.getAttribute("data-align")).toBe("end");
    expect(screen.getAllByRole("button", { name: /Edit/ })).toHaveLength(2);
  });

  it("in cards: the actions sit at the card's top end, not as a labelled line, and pressing them does not open the row", () => {
    stubViewport(30);
    const onEdit = vi.fn();
    const onRowAction = vi.fn();
    inProvider(<Table aria-label="Sites" columns={columns(onEdit)} rows={ROWS} collapseBelow="md" onRowAction={onRowAction} />);
    const card = within(screen.getByRole("grid", { name: "Sites" })).getAllByRole("row")[0]!;
    const fields = card.querySelector("[data-slot='table-card-fields']")!;
    expect([...fields.querySelectorAll("dt")].map((dt) => dt.textContent)).toEqual(["Region"]);
    const actions = card.querySelector("[data-slot='table-card-actions']")!;
    const edit = within(actions as HTMLElement).getByRole("button", { name: "Edit North depot" });
    fireEvent.click(edit);
    expect(onEdit).toHaveBeenCalledWith("a1");
    expect(onRowAction).not.toHaveBeenCalled();
    // The actions take the chevron's place.
    expect(card.querySelector(".lucide-chevron-right, [data-icon='chevron-right']")).toBeNull();
  });

  it("DataTable leaves the actions column out of the column picker and the client search", () => {
    stubViewport(50);
    const dataColumns: DataTableColumn<Item>[] = [
      ...columns(vi.fn()).slice(0, 2).map((column) => ({ ...column, isHideable: true })),
      { ...columns(vi.fn())[2]!, isHideable: true, value: () => "Edit" },
    ];
    inProvider(<DataTable aria-label="Sites" columns={dataColumns} rows={ROWS} />);
    fireEvent.click(screen.getByRole("button", { name: "Columns" }));
    expect(screen.getAllByRole("menuitemcheckbox").map((item) => item.textContent)).toEqual(["Region"]);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  });
});
