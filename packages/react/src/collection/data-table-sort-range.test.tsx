import * as React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { registerLocalWords } from "../index";
import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableResult } from "./index";
import { dateRangeText } from "./data-table-range";

type Row = { id: string; name: string };
const COLUMNS: DataTableColumn<Row>[] = [{ key: "name", header: "Name", isRowHeader: true, isSortable: true }];
const ROWS: Row[] = [{ id: "1", name: "Desk" }];
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en-US">{ui}</DesignSystemProvider>);
const sortButton = () => screen.queryByRole("button", { name: /^Sort/ });

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: !/width >=/.test(query) && /max-width/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  cleanup();
  registerLocalWords(null);
  vi.unstubAllGlobals();
});

describe("DataTable Sort button", () => {
  it("is a button with an icon before anything is sorted", () => {
    show(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} collapseBelow="md" />);
    expect(sortButton()!.getAttribute("data-variant")).toBe("default");
    expect(sortButton()!.querySelector("[data-icon='arrow-up-down']")).toBeTruthy();
  });

  it("is not there over an empty list, and is while the first rows load", () => {
    show(<DataTable aria-label="Items" columns={COLUMNS} rows={[]} collapseBelow="md" />);
    expect(sortButton()).toBeNull();
    cleanup();
    show(<DataTable aria-label="Items" columns={COLUMNS} rows={[]} isLoading collapseBelow="md" />);
    expect(sortButton()).toBeTruthy();
  });

  it("goes when the server answers with no rows", async () => {
    let answer: (result: DataTableResult<Row>) => void = () => {};
    const query = () => new Promise<DataTableResult<Row>>((resolve) => (answer = resolve));
    show(<DataTable aria-label="Items" columns={COLUMNS} query={query} collapseBelow="md" />);
    expect(sortButton()).toBeTruthy();
    await act(async () => answer({ rows: [], total: 0 }));
    expect(sortButton()).toBeNull();
  });
});

describe("date range filter text", () => {
  const range = "2020-02-12~2020-02-16";
  it("goes through the app's own words", () => {
    registerLocalWords((_, text) => text.replace("Feb", "shk"));
    expect(dateRangeText(range, "day", "en-GB")).toBe("12 shk 2020 – 16 shk 2020");
  });
  it("is Intl's own text without them", () => {
    expect(dateRangeText(range, "day", "en-GB")).toBe("12 Feb 2020 – 16 Feb 2020");
  });
});
