import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, useDataTableUrl, type DataTableColumn, type DataTableProps, type DataTableQuery, type UseDataTableUrlOptions } from "./index";
import { readView, writeView } from "./data-table-url";

type Row = { id: string; code: string; owner: string };
const ROWS: Row[] = Array.from({ length: 60 }, (_, index) => ({
  id: `r${index + 1}`,
  code: `ITM-${100 + index}`,
  owner: index % 2 === 0 ? "Alpha Team" : "Beta Team",
}));
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "code", header: "Item", isRowHeader: true },
  { key: "owner", header: "Owner" },
];

function server() {
  return vi.fn(async (view: DataTableQuery) => {
    const rows = view.search ? ROWS.filter((row) => row.owner.includes(view.search)) : ROWS;
    return { rows: rows.slice((view.page - 1) * view.pageSize, view.page * view.pageSize), total: rows.length };
  });
}

type UrlProps = DataTableProps<Row> & Pick<UseDataTableUrlOptions, "searchParams" | "syncSearch">;
function UrlTable({ searchParams, syncSearch, ...table }: UrlProps) {
  const url = useDataTableUrl({ pageSize: table.pageSize, pageSizeOptions: table.pageSizeOptions, searchParams, syncSearch });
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
  vi.useRealTimers();
});

describe("DataTable URL format: perPage and syncSearch", () => {
  const options = { filterKeys: [], defaultPageSize: 25, pageSizeOptions: [25, 50, 100] };

  it("writes perPage only when it differs from the default; reads back only offered sizes", () => {
    expect(writeView(new URLSearchParams(), { page: 1, search: "", filters: {}, pageSize: 50 }, options).toString()).toBe("perPage=50");
    expect(writeView(new URLSearchParams(), { page: 1, search: "", filters: {}, pageSize: 25 }, options).toString()).toBe("");
    expect(readView(new URLSearchParams("perPage=50"), options).pageSize).toBe(50);
    expect(readView(new URLSearchParams("perPage=100000"), options).pageSize).toBeUndefined();
    expect(readView(new URLSearchParams("perPage=50"), { filterKeys: [] }).pageSize).toBeUndefined();
  });

  it("syncSearch false never writes q, strips an old one and ignores an incoming one", () => {
    const off = { filterKeys: [], syncSearch: false };
    expect(writeView(new URLSearchParams("q=old%40example.com&tab=1"), { page: 2, search: "someone@example.com", filters: {} }, off).toString()).toBe("tab=1&page=2");
    expect(readView(new URLSearchParams("q=someone%40example.com"), off).search).toBe("");
  });
});

describe("DataTable search and page size controls", { timeout: 20_000 }, () => {
  it("showSearch false leaves out the box, and an old ?q= filters nothing", async () => {
    const query = server();
    inProvider(<UrlTable aria-label="Items" columns={COLUMNS} query={query} showSearch={false} searchParams="q=Beta" />);
    await waitFor(() => expect(codes()).toHaveLength(20));
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "" }), expect.any(AbortSignal));
    expect(screen.queryByText("No records match your search and filters")).toBeNull();
  });

  it("pageSizeOptions shows the picker; a pick refetches page 1 at that size and writes perPage", async () => {
    const query = server();
    const navigate = inProvider(<UrlTable aria-label="Items" columns={COLUMNS} query={query} pageSize={25} pageSizeOptions={[25, 50, 100]} searchParams="page=2" />);
    await waitFor(() => expect(codes()).toHaveLength(25));
    fireEvent.click(screen.getByRole("button", { name: "Per page: 25" }));
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "50" }));
    await waitFor(() => expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 50 }), expect.any(AbortSignal)));
    expect(navigate.mock.lastCall?.[0]).toBe("/?perPage=50");
    await waitFor(() => expect(codes()).toHaveLength(50));
  });

  it("without pageSizeOptions there is no picker", async () => {
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} />);
    expect(codes()).toHaveLength(20);
    expect(screen.queryByRole("button", { name: /Per page/ })).toBeNull();
  });

  it("searchDebounce sets the wait; Enter runs a waiting search at once", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const query = server();
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} query={query} searchDebounce={3000} />);
    await waitFor(() => expect(codes()).toHaveLength(20));
    const calls = query.mock.calls.length;
    const box = screen.getByRole("searchbox", { name: "Search" });
    fireEvent.change(box, { target: { value: "Beta" } });
    await act(async () => void vi.advanceTimersByTime(1000));
    expect(query.mock.calls.length).toBe(calls);
    await act(async () => void vi.advanceTimersByTime(2100));
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "Beta" }), expect.any(AbortSignal));
    fireEvent.change(box, { target: { value: "Alpha" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "Alpha" }), expect.any(AbortSignal));
  });

  it("searchTrigger submit searches only on Enter; clearing the box clears the search", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const query = server();
    inProvider(<DataTable aria-label="Items" columns={COLUMNS} query={query} searchTrigger="submit" />);
    await waitFor(() => expect(codes()).toHaveLength(20));
    const calls = query.mock.calls.length;
    const box = screen.getByRole("searchbox", { name: "Search" });
    fireEvent.change(box, { target: { value: "Beta" } });
    await act(async () => void vi.advanceTimersByTime(5000));
    expect(query.mock.calls.length).toBe(calls);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "Beta" }), expect.any(AbortSignal));
    fireEvent.click(screen.getByRole("button", { name: /Clear/ }));
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "" }), expect.any(AbortSignal));
  });

  it("syncSearch false keeps the term out of the URL; paging and Back keep it in the box", async () => {
    const query = server();
    const navigate = inProvider(<UrlTable aria-label="Items" columns={COLUMNS} query={query} syncSearch={false} searchTrigger="submit" />);
    await waitFor(() => expect(codes()).toHaveLength(20));
    const box = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement;
    fireEvent.change(box, { target: { value: "Beta" } });
    fireEvent.keyDown(box, { key: "Enter" });
    await waitFor(() => expect(codes()).toHaveLength(20));
    fireEvent.click(screen.getByRole("button", { name: /Next page/ }));
    expect(navigate.mock.lastCall?.[0]).toBe("/?page=2");
    expect(navigate.mock.calls.every(([href]) => !href.includes("q="))).toBe(true);
    act(() => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await waitFor(() => expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "Beta" }), expect.any(AbortSignal)));
    expect(box.value).toBe("Beta");
  });
});
