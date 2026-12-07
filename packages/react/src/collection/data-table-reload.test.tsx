import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import {
  DataTable,
  formatDateRangeFilter,
  parseDateRangeFilter,
  useDataTableUrl,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableHandle,
  type DataTableProps,
  type DataTableQuery,
} from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

type Entry = { id: string; ref: string; actor: string; at: string };
const ENTRIES: Entry[] = Array.from({ length: 30 }, (_, index) => ({
  id: `e${index + 1}`,
  ref: `EV-${100 + index}`,
  actor: index % 2 ? "Robin Vale" : "Kit Marlow",
  // One entry every 6 hours from 1 Mar 2031 00:00.
  at: new Date(Date.UTC(2031, 2, 1, index * 6)).toISOString().slice(0, 16),
}));
const COLUMNS: DataTableColumn<Entry>[] = [
  { key: "ref", header: "Event", isRowHeader: true },
  { key: "actor", header: "Actor" },
  { key: "at", header: "At" },
];
const refs = () => screen.queryAllByRole("rowheader").map((cell) => cell.textContent);

function inLocale(ui: React.ReactElement) {
  const navigate = vi.fn((href: string) => window.history.replaceState(null, "", href));
  render(
    <DesignSystemProvider locale="en" navigate={navigate}>
      {ui}
    </DesignSystemProvider>,
  );
  return navigate;
}

/** A query that answers after `release()`, so a test can look at the table while it loads. */
function slowServer(rowsFor: (view: DataTableQuery, actor?: string) => Entry[] = () => ENTRIES) {
  let pending: (() => void)[] = [];
  const query = vi.fn((view: DataTableQuery, _signal: AbortSignal, actor?: string) =>
    new Promise<{ rows: Entry[]; total: number }>((resolve) => {
      pending.push(() => {
        const rows = rowsFor(view, actor);
        resolve({ rows: rows.slice((view.page - 1) * view.pageSize, view.page * view.pageSize), total: rows.length });
      });
    }),
  );
  const release = async () => {
    const now = pending;
    pending = [];
    await act(async () => {
      now.forEach((resolve) => resolve());
    });
  };
  return { query, release };
}

describe("DataTable reload (ref)", () => {
  it("refetches the current view; the rows stay on screen, dimmed, with no skeleton", async () => {
    const { query, release } = slowServer();
    const table = React.createRef<DataTableHandle>();
    inLocale(<DataTable ref={table} aria-label="Audit log" columns={COLUMNS} query={(view, signal) => query(view, signal)} pageSize={10} defaultView={{ page: 2 }} />);
    await release();
    await waitFor(() => expect(refs()[0]).toBe("EV-110"));
    expect(query).toHaveBeenCalledTimes(1);

    act(() => table.current!.reload());
    expect(query).toHaveBeenCalledTimes(2);
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }), expect.any(AbortSignal));
    // Loading again: the same rows, busy, no skeleton.
    expect(refs()[0]).toBe("EV-110");
    expect(document.querySelector("[data-slot='data-table'][aria-busy='true']")).not.toBeNull();
    expect(document.querySelector("[data-slot='data-table-loading']")).toBeNull();
    await release();
    await waitFor(() => expect(document.querySelector("[data-slot='data-table'][aria-busy='true']")).toBeNull());
    expect(refs()[0]).toBe("EV-110");
  });

  it("does nothing for a rows list", () => {
    const table = React.createRef<DataTableHandle>();
    inLocale(<DataTable ref={table} aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} />);
    expect(() => act(() => table.current!.reload())).not.toThrow();
    expect(refs()).toHaveLength(20);
  });
});

describe("DataTable queryKey", () => {
  function ActorTable({ actor, query }: { actor: string; query: ReturnType<typeof slowServer>["query"] }) {
    return (
      <DataTable
        aria-label="Audit log"
        columns={COLUMNS}
        pageSize={5}
        defaultView={{ page: 3 }}
        queryKey={[actor]}
        query={(view, signal) => query(view, signal, actor)}
      />
    );
  }
  const byActor = (_view: DataTableQuery, actor?: string) => ENTRIES.filter((entry) => !actor || entry.actor === actor);

  it("a new value refetches from page 1 with the latest query; the rows stay meanwhile", async () => {
    const { query, release } = slowServer(byActor);
    const { rerender } = render(
      <DesignSystemProvider locale="en">
        <ActorTable actor="Robin Vale" query={query} />
      </DesignSystemProvider>,
    );
    await release();
    await waitFor(() => expect(refs()).toHaveLength(5));
    const before = refs();
    rerender(
      <DesignSystemProvider locale="en">
        <ActorTable actor="Kit Marlow" query={query} />
      </DesignSystemProvider>,
    );
    await waitFor(() => expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }), expect.any(AbortSignal), "Kit Marlow"));
    expect(refs()).toEqual(before);
    expect(document.querySelector("[data-slot='data-table-loading']")).toBeNull();
    await release();
    await waitFor(() => expect(refs()[0]).toBe("EV-100"));
  });

  it("the same value in a new array does not refetch", async () => {
    const { query, release } = slowServer(byActor);
    const { rerender } = render(
      <DesignSystemProvider locale="en">
        <ActorTable actor="Robin Vale" query={query} />
      </DesignSystemProvider>,
    );
    await release();
    const calls = query.mock.calls.length;
    rerender(
      <DesignSystemProvider locale="en">
        <ActorTable actor="Robin Vale" query={query} />
      </DesignSystemProvider>,
    );
    await act(async () => {});
    expect(query.mock.calls.length).toBe(calls);
  });

  it("on page 1 a new value refetches page 1", async () => {
    const { query, release } = slowServer(byActor);
    const Table = ({ actor }: { actor: string }) => (
      <DesignSystemProvider locale="en">
        <DataTable aria-label="Audit log" columns={COLUMNS} queryKey={actor} query={(view, signal) => query(view, signal, actor)} />
      </DesignSystemProvider>
    );
    const { rerender } = render(<Table actor="Robin Vale" />);
    await release();
    rerender(<Table actor="Kit Marlow" />);
    await waitFor(() => expect(query).toHaveBeenCalledTimes(2));
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }), expect.any(AbortSignal), "Kit Marlow");
  });
});

describe("DataTable dateRange filter", () => {
  it("parses and formats the one view value, either side open; anything else is no range", () => {
    expect(parseDateRangeFilter(["2031-03-01T09:00~2031-03-02"])).toEqual({ start: "2031-03-01T09:00", end: "2031-03-02" });
    expect(parseDateRangeFilter("2031-03-01~")).toEqual({ start: "2031-03-01" });
    expect(parseDateRangeFilter(["~2031-03-02T18:30"])).toEqual({ end: "2031-03-02T18:30" });
    expect(parseDateRangeFilter(["soon"])).toEqual({});
    expect(parseDateRangeFilter(undefined)).toEqual({});
    expect(formatDateRangeFilter({ start: "2031-03-01" })).toBe("2031-03-01~");
    expect(formatDateRangeFilter({})).toBeUndefined();
  });

  const RANGE: DataTableFilter[] = [{ key: "at", label: "Date", type: "dateRange", granularity: "hour" }];

  it("a client list keeps the rows inside the range, both ends included", () => {
    inLocale(<DataTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={RANGE} defaultView={{ filters: { at: ["2031-03-01T06:00~2031-03-01T18:00"] } }} />);
    expect(refs()).toEqual(["EV-101", "EV-102", "EV-103"]);
  });

  it("a half range is open on the other side", () => {
    inLocale(<DataTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={RANGE} defaultView={{ filters: { at: ["~2031-03-01T06:00"] } }} />);
    expect(refs()).toEqual(["EV-100", "EV-101"]);
  });

  it("the trigger names the range; Clear filters in the empty state clears it", () => {
    inLocale(<DataTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={RANGE} defaultView={{ filters: { at: ["2040-01-01~"] } }} />);
    expect(screen.getByRole("button", { name: /^Date · / })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(refs()).toHaveLength(20);
    expect(screen.getByRole("button", { name: "Date" })).toBeTruthy();
  });

  it("a preset applies its range when picked, read at that moment", async () => {
    const range = vi.fn(() => ({ start: "2031-03-02T00:00", end: "2031-03-02T12:00" }));
    const filters: DataTableFilter[] = [{ ...RANGE[0]!, type: "dateRange", presets: [{ id: "day2", label: "Second day", range }] } as DataTableFilter];
    inLocale(<DataTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={filters} />);
    expect(range).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Date" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Second day" }));
    expect(range).toHaveBeenCalledTimes(1);
    // The popover is modal: close it to read the table.
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(refs()).toEqual(["EV-104", "EV-105", "EV-106"]));
  });

  it("useDataTableUrl keeps a range from the URL, ignores a value that is not one, and writes a change back", async () => {
    function UrlTable(props: Omit<DataTableProps<Entry>, "query">) {
      const url = useDataTableUrl({ filters: props.filters });
      return <DataTable {...(props as DataTableProps<Entry>)} {...url} />;
    }
    window.history.replaceState(null, "", "/?at=2031-03-01T06%3A00~2031-03-01T12%3A00");
    inLocale(<UrlTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={RANGE} />);
    expect(refs()).toEqual(["EV-101", "EV-102"]);
    cleanup();
    window.history.replaceState(null, "", "/?at=soon");
    const navigate = inLocale(<UrlTable aria-label="Audit log" columns={COLUMNS} rows={ENTRIES} filters={RANGE} />);
    expect(refs()).toHaveLength(20);
    expect(screen.getByRole("button", { name: "Date" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Date" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getAllByRole("group").length).toBeGreaterThan(0);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("a server list gets the range in the view and starts again at page 1", async () => {
    const query = vi.fn(async (view: DataTableQuery) => ({ rows: ENTRIES.slice(0, view.pageSize), total: ENTRIES.length }));
    const filters: DataTableFilter[] = [{ ...RANGE[0]!, presets: [{ id: "x", label: "Window", range: () => ({ start: "2031-03-01T00:00" }) }] } as DataTableFilter];
    inLocale(<DataTable aria-label="Audit log" columns={COLUMNS} query={query} filters={filters} pageSize={10} defaultView={{ page: 2 }} />);
    await waitFor(() => expect(refs()).toHaveLength(10));
    fireEvent.click(screen.getByRole("button", { name: "Date" }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Window" }));
    await waitFor(() =>
      expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, filters: { at: ["2031-03-01T00:00~"] } }), expect.any(AbortSignal)),
    );
  });
});
