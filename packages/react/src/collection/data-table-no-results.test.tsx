import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { Button } from "../action/button";
import { EmptyState } from "../feedback/empty-state";
import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableFilter } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Note = { id: string; title: string; state: "open" | "done" };
const NOTES: Note[] = [
  { id: "n1", title: "Swap the lamp", state: "done" },
  { id: "n2", title: "Paint the fence", state: "done" },
];
const COLUMNS: DataTableColumn<Note>[] = [
  { key: "title", header: "Note", isRowHeader: true },
  { key: "state", header: "State" },
];
const FILTERS: DataTableFilter[] = [
  { key: "state", label: "State", options: [{ id: "open", label: "Open" }, { id: "done", label: "Done" }] },
];
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en">{ui}</DesignSystemProvider>);

describe("DataTable noResultsState", () => {
  it("left out, a search or filter with no rows shows the default sentence and Clear filters", () => {
    inLocale(<DataTable aria-label="Notes" columns={COLUMNS} rows={NOTES} filters={FILTERS} defaultView={{ filters: { state: ["open"] } }} />);
    expect(screen.getByText("No records match your search and filters")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeTruthy();
  });

  it("a node replaces it when filtered; the unfiltered empty list keeps emptyState", () => {
    inLocale(
      <DataTable
        aria-label="Notes"
        columns={COLUMNS}
        rows={NOTES}
        filters={FILTERS}
        defaultView={{ filters: { state: ["open"] } }}
        noResultsState={<EmptyState size="small" icon="inbox" title="Nothing waiting" />}
      />,
    );
    expect(screen.getByText("Nothing waiting")).toBeTruthy();
    expect(screen.queryByText("No records match your search and filters")).toBeNull();
    cleanup();
    inLocale(
      <DataTable
        aria-label="Notes"
        columns={COLUMNS}
        rows={[]}
        filters={FILTERS}
        emptyState={<EmptyState size="small" icon="inbox" title="No notes yet" />}
        noResultsState={<EmptyState size="small" icon="inbox" title="Nothing waiting" />}
      />,
    );
    expect(screen.getByText("No notes yet")).toBeTruthy();
    expect(screen.queryByText("Nothing waiting")).toBeNull();
  });

  it("a function gets clearFilters, which empties the search and every filter", () => {
    inLocale(
      <DataTable
        aria-label="Notes"
        columns={COLUMNS}
        rows={NOTES}
        filters={FILTERS}
        defaultView={{ search: "lamp", filters: { state: ["open"] } }}
        noResultsState={({ clearFilters }) => (
          <EmptyState size="small" icon="inbox" title="Nothing waiting" primaryAction={<Button size="small" onPress={clearFilters}>Show all notes</Button>} />
        )}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show all notes" }));
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Swap the lamp", "Paint the fence"]);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
  });
});
