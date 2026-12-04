import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, useDataTableUrl, type DataTableColumn, type DataTableFilter, type DataTableProps } from "./index";

type Row = { id: string; code: string; state: string };
const STATES = ["open", "held", "done"];
const ROWS: Row[] = Array.from({ length: 12 }, (_, index) => ({ id: `r${index}`, code: `ITM-${100 + index}`, state: STATES[index % 3]! }));
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "code", header: "Item", isRowHeader: true },
  { key: "state", header: "State" },
];
const SINGLE: DataTableFilter[] = [
  { key: "state", label: "State", selectionMode: "single", options: STATES.map((id) => ({ id, label: id[0]!.toUpperCase() + id.slice(1) })) },
];

function UrlTable({ searchParams, ...table }: DataTableProps<Row> & { searchParams?: string }) {
  const url = useDataTableUrl({ filters: table.filters, searchParams });
  return <DataTable {...(table as DataTableProps<Row>)} {...url} />;
}

function inProvider(ui: React.ReactElement) {
  const navigate = vi.fn((href: string) => window.history.replaceState(null, "", href));
  render(
    <DesignSystemProvider locale="en-US" navigate={navigate}>
      {ui}
    </DesignSystemProvider>,
  );
  return navigate;
}
const codes = () => screen.queryAllByRole("rowheader").map((cell) => cell.textContent);

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("DataTable toolbar", { timeout: 20_000 }, () => {
  it("searchLabel names the box and is its placeholder; searchPlaceholder replaces only the hint", () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} searchLabel="Search items" />);
    const box = screen.getByRole("searchbox", { name: "Search items" });
    expect(box.getAttribute("placeholder")).toBe("Search items");
    cleanup();
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} searchLabel="Search items" searchPlaceholder="Code or state" />);
    expect(screen.getByRole("searchbox", { name: "Search items" }).getAttribute("placeholder")).toBe("Code or state");
  });

  it("a single-choice filter offers All plus the options, keeps one value, and writes it to the URL", async () => {
    const navigate = inProvider(<UrlTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={SINGLE} />);
    expect(codes()).toHaveLength(12);
    fireEvent.click(screen.getByRole("button", { name: "State" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual(["All", "Open", "Held", "Done"]);
    expect(within(menu).getByRole("menuitemradio", { name: "All" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(within(menu).getByRole("menuitemradio", { name: "Held" }));
    expect(navigate.mock.lastCall?.[0]).toBe("/?state=held");
    await waitFor(() => expect(screen.getByRole("button", { name: "State · Held" })).toBeTruthy());
    expect(screen.getAllByRole("row").slice(1).every((row) => row.textContent!.includes("held"))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "State · Held" }));
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "All" }));
    expect(navigate.mock.lastCall?.[0]).toBe("/");
    await waitFor(() => expect(codes()).toHaveLength(12));
  });

  it("from the URL a single-choice filter keeps only the first value", () => {
    inProvider(<UrlTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={SINGLE} searchParams="state=done&state=open" />);
    expect(screen.getByRole("button", { name: "State · Done" })).toBeTruthy();
    expect(screen.getAllByRole("row").slice(1).every((row) => row.textContent!.includes("done"))).toBe(true);
  });

  it("toolbarStart sits after the filters and toolbarEnd before the column picker, in the same toolbar", () => {
    inProvider(
      <DataTable
        aria-label="Items"
        columns={[COLUMNS[0]!, { ...COLUMNS[1]!, isHideable: true }]}
        rows={ROWS}
        filters={SINGLE}
        toolbarStart={<button type="button">Archived only</button>}
        toolbarEnd={<button type="button">Export</button>}
      />,
    );
    const toolbar = screen.getByRole("toolbar", { name: "List tools" });
    const names = within(toolbar).getAllByRole("button").map((button) => button.textContent);
    expect(names).toEqual(["State", "Archived only", "Export", "Columns"]);
  });

  it("with collapseBelow the search box goes full width under that breakpoint", () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    const wrapper = document.querySelector("[data-slot='data-table-search']")!;
    expect(wrapper.className.split(" ")).toEqual(expect.arrayContaining(["w-56", "max-md:w-full"]));
  });
});
