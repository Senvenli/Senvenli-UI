import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { Button } from "../action/button";
import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableFilter } from "./index";

// A DataTable with nothing for its toolbar (no search, filters, app controls or column picker) draws no toolbar.

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Note = { id: string; title: string; state: string };
const NOTES: Note[] = [
  { id: "n1", title: "Swap the lamp", state: "done" },
  { id: "n2", title: "Paint the fence", state: "open" },
];
const COLUMNS: DataTableColumn<Note>[] = [
  { key: "title", header: "Note", isRowHeader: true },
  { key: "state", header: "State" },
];
const FILTERS: DataTableFilter[] = [
  { key: "state", label: "State", options: [{ id: "open", label: "Open" }, { id: "done", label: "Done" }] },
];
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en">{ui}</DesignSystemProvider>);
const toolbar = (container: HTMLElement) => container.querySelector('[data-slot="toolbar"]');

describe("DataTable toolbar", () => {
  it("showSearch={false} and nothing else: no toolbar", () => {
    const { container } = inLocale(<DataTable aria-label="Notes" columns={COLUMNS} rows={NOTES} showSearch={false} />);
    expect(toolbar(container)).toBeNull();
    expect(screen.getByRole("grid", { name: "Notes" })).toBeTruthy();
  });

  it("a slot that renders nothing (false, null) does not bring the toolbar back", () => {
    const { container } = inLocale(
      <DataTable aria-label="Notes" columns={COLUMNS} rows={NOTES} showSearch={false} toolbarStart={false} toolbarEnd={null} />,
    );
    expect(toolbar(container)).toBeNull();
  });

  it("the search, a filter, an app control or a hideable column each keep the toolbar", () => {
    const cases: React.ReactElement[] = [
      <DataTable key="search" aria-label="Notes" columns={COLUMNS} rows={NOTES} />,
      <DataTable key="filter" aria-label="Notes" columns={COLUMNS} rows={NOTES} showSearch={false} filters={FILTERS} />,
      <DataTable key="start" aria-label="Notes" columns={COLUMNS} rows={NOTES} showSearch={false} toolbarStart={<Button size="small">Week</Button>} />,
      <DataTable key="end" aria-label="Notes" columns={COLUMNS} rows={NOTES} showSearch={false} toolbarEnd={<Button size="small">Export</Button>} />,
      <DataTable
        key="columns"
        aria-label="Notes"
        columns={[COLUMNS[0], { ...COLUMNS[1], isHideable: true }]}
        rows={NOTES}
        showSearch={false}
      />,
    ];
    for (const ui of cases) {
      const { container, unmount } = inLocale(ui);
      expect(toolbar(container), String(ui.key)).not.toBeNull();
      unmount();
    }
  });
});
