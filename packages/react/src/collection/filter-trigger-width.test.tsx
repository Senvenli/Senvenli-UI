import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { Pagination } from "../navigation/pagination";
import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableFilter } from "./index";

type Row = { id: string; code: string; state: string };
const ROWS: Row[] = [{ id: "a", code: "ITM-1", state: "open" }, { id: "b", code: "ITM-2", state: "held" }];
const COLUMNS: DataTableColumn<Row>[] = [{ key: "code", header: "Item", isRowHeader: true }];
const OPTIONS = [
  { id: "open", label: "Open" },
  { id: "held", label: "Waiting for inspection" },
  { id: "done", label: "Done" },
  { id: "lost", label: "Lost" },
];
const FILTERS: DataTableFilter[] = [
  { key: "state", label: "State", selectionMode: "single", options: OPTIONS },
  { key: "tags", label: "Tags", options: OPTIONS },
  { key: "at", label: "Received", type: "dateRange" },
];

const texts = (button: HTMLElement) =>
  [...button.querySelectorAll("[data-slot='button-value-sizer']")].map((sizer) => sizer.getAttribute("data-text"));
const table = (props: Partial<React.ComponentProps<typeof DataTable<Row>>> = {}) =>
  render(
    <DesignSystemProvider locale="en-US">
      <DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={FILTERS} labels="above" {...props} />
    </DesignSystemProvider>,
  );

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

describe("triggers that show a value reserve their longest one", { timeout: 20_000 }, () => {
  it("a single-choice filter reserves All and every option, and keeps them after a choice", async () => {
    table();
    const reserved = ["All", ...OPTIONS.map((option) => option.label)];
    const state = screen.getByRole("button", { name: "State All" });
    expect(texts(state)).toEqual(reserved);
    fireEvent.click(state);
    fireEvent.click(within(await screen.findByRole("menu")).getByRole("menuitemradio", { name: "Done" }));
    await waitFor(() => expect(texts(screen.getByRole("button", { name: "State Done" }))).toEqual(reserved));
  });

  it("a multiple-choice filter also reserves its count; counts that differ only in digits share one", () => {
    table();
    expect(texts(screen.getByRole("button", { name: "Tags All" }))).toEqual(["All", ...OPTIONS.map((option) => option.label), "4 selected"]);
  });

  it("a date range reserves a two-sided range in every month", () => {
    table();
    const reserved = texts(screen.getByRole("button", { name: "Received All" }));
    expect(reserved).toHaveLength(13);
    expect(reserved[0]).toBe("All");
    expect(reserved).toContain("Sep 28 – Sep 28");
  });

  it("the reserved texts are never read or found, and a long value is cut", () => {
    table();
    const state = screen.getByRole("button", { name: "State All" });
    expect(state.textContent).toBe("All");
    for (const sizer of state.querySelectorAll("[data-slot='button-value-sizer']")) {
      expect(sizer.getAttribute("aria-hidden")).toBe("true");
      expect(sizer.childNodes).toHaveLength(0);
    }
    expect(state.querySelector("[data-slot='button-value-frame']")!.className).toContain("max-w-56");
    expect(state.querySelector("[data-slot='button-value']")!.className).toContain("truncate");
  });

  it("buttons that name themselves (inline) reserve nothing", () => {
    table({ labels: "inline" });
    expect(document.querySelectorAll("[data-slot='button-value-sizer']")).toHaveLength(0);
  });

  it("the pager's page size reserves its widest size", () => {
    render(
      <DesignSystemProvider locale="en-US">
        <Pagination page={1} pageSize={20} total={900} pageSizeOptions={[20, 50, 100]} onPageChange={() => {}} onPageSizeChange={() => {}} />
      </DesignSystemProvider>,
    );
    const size = document.querySelector<HTMLElement>("[data-slot='pagination-size'] button")!;
    expect(size.textContent).toBe("20");
    expect(texts(size)).toEqual(["50", "100"]);
  });
});
