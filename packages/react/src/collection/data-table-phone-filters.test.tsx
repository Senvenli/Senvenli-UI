import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Drawer } from "../overlay/index";
import { DesignSystemProvider } from "../provider";
import { TagGroup } from "../selection/index";
import { DataTable, type DataTableColumn, type DataTableFilter, type DataTableView } from "./index";

/** Three or more filters on a phone: one button, a panel that applies on "Show results", and removable tags. */

type Row = { id: string; code: string; state: string; channel: string; at: string };
const ROWS: Row[] = [
  { id: "a", code: "ITM-1", state: "open", channel: "web", at: "2026-11-12" },
  { id: "b", code: "ITM-2", state: "open", channel: "shop", at: "2026-11-13" },
  { id: "c", code: "ITM-3", state: "done", channel: "web", at: "2026-11-14" },
];
const COLUMNS: DataTableColumn<Row>[] = [{ key: "code", header: "Item", isRowHeader: true }];
const FILTERS: DataTableFilter[] = [
  { key: "state", label: "State", selectionMode: "single", options: [{ id: "open", label: "Open" }, { id: "done", label: "Done" }] },
  { key: "channel", label: "Channel", options: [{ id: "web", label: "Web" }, { id: "shop", label: "Shop" }] },
  { key: "at", label: "Received", type: "dateRange" },
];

let width = 390;
let listeners: (() => void)[] = [];
beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
beforeEach(() => {
  width = 390;
  listeners = [];
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      const from = /width >= (\d+)rem/.exec(query);
      if (from) return width >= Number(from[1]) * 16;
      return width <= Number(/max-width:\s*(\d+)px/.exec(query)?.[1] ?? Infinity);
    },
    media: query,
    addEventListener: (_: string, notify: () => void) => listeners.push(notify),
    removeEventListener: (_: string, notify: () => void) => { listeners = listeners.filter((item) => item !== notify); },
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const turnTo = (next: number) => act(() => {
  width = next;
  listeners.forEach((notify) => notify());
});
const onViewChange = vi.fn();
function table(props: { filters?: DataTableFilter[]; defaultView?: Partial<DataTableView> } = {}) {
  onViewChange.mockClear();
  return render(
    <DesignSystemProvider locale="en-US">
      <DataTable aria-label="Items" columns={COLUMNS} rows={ROWS} filters={props.filters ?? FILTERS} defaultView={props.defaultView} onViewChange={onViewChange} />
    </DesignSystemProvider>,
  );
}
const codes = () => screen.queryAllByRole("rowheader", { hidden: true }).map((cell) => cell.textContent);
const openPanel = async () => {
  fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
  return screen.findByRole("dialog", { name: "Filters" });
};
const choose = async (panel: HTMLElement, trigger: string, option: string, role = "menuitemradio") => {
  fireEvent.click(within(panel).getByRole("button", { name: trigger }));
  fireEvent.click(within(await screen.findByRole("menu")).getByRole(role, { name: option }));
};

describe("DataTable filters on a phone", { timeout: 20_000 }, () => {
  it("three filters go behind one button; the search box stays", () => {
    table();
    expect(screen.getByRole("searchbox")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Filters" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "State" })).toBeNull();
  });

  it("two filters, or a wide screen, keep them in the toolbar", () => {
    table({ filters: FILTERS.slice(0, 2) });
    expect(screen.queryByRole("button", { name: "Filters" })).toBeNull();
    expect(screen.getByRole("button", { name: "State" })).toBeTruthy();
    cleanup();
    width = 1024;
    table({ defaultView: { filters: { state: ["open"] } } });
    expect(screen.queryByRole("button", { name: /^Filters/ })).toBeNull();
    expect(screen.getByRole("button", { name: "State · Open" })).toBeTruthy();
    expect(document.querySelector("[data-slot='data-table-active-filters']")).toBeNull();
  });

  it("nothing changes until Show results, then all choices at once, from page 1", async () => {
    table();
    const panel = await openPanel();
    await choose(panel, "State All", "Open");
    await waitFor(() => expect(within(panel).getByRole("button", { name: "State Open" })).toBeTruthy());
    await choose(panel, "Channel All", "Web", "menuitemcheckbox");
    expect(onViewChange).not.toHaveBeenCalled();
    // The button counts what is applied, not what is being chosen.
    expect(document.querySelector("[data-slot='data-table-filters']")!.textContent).toBe("Filters");
    expect(codes()).toEqual(["ITM-1", "ITM-2", "ITM-3"]);
    fireEvent.click(screen.getByRole("button", { name: "Show results", hidden: true }));
    await waitFor(() => expect(codes()).toEqual(["ITM-1"]));
    expect(onViewChange).toHaveBeenCalledTimes(1);
    expect(onViewChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, filters: { state: ["open"], channel: ["web"] } }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Filters · 2" })).toBeTruthy());
  });

  it("closed without Show results, the choices are gone the next time", async () => {
    table();
    const panel = await openPanel();
    await choose(panel, "State All", "Open");
    await waitFor(() => expect(within(panel).getByRole("button", { name: "State Open" })).toBeTruthy());
    fireEvent.click(panel.querySelector("[data-slot='drawer-close']")!);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onViewChange).not.toHaveBeenCalled();
    expect(within(await openPanel()).getByRole("button", { name: "State All" })).toBeTruthy();
  });

  it("Show results without a change keeps the view as it is", async () => {
    table();
    await openPanel();
    fireEvent.click(screen.getByRole("button", { name: "Show results" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onViewChange).not.toHaveBeenCalled();
  });

  it("Clear empties the panel, and only Show results empties the list's filters", async () => {
    table({ defaultView: { filters: { state: ["done"], channel: ["web"] } } });
    const panel = await openPanel();
    fireEvent.click(within(panel).getByRole("button", { name: "Clear" }));
    expect(within(panel).getByRole("button", { name: "State All" })).toBeTruthy();
    expect(codes()).toEqual(["ITM-3"]);
    expect(onViewChange).not.toHaveBeenCalled();
    expect(document.querySelector("[data-slot='data-table-filters']")!.textContent).toBe("Filters · 2");
    fireEvent.click(within(panel).getByRole("button", { name: "Show results" }));
    await waitFor(() => expect(codes()).toHaveLength(3));
  });

  it("turning the phone keeps the open panel and its choices", async () => {
    table();
    const panel = await openPanel();
    await choose(panel, "State All", "Open");
    await waitFor(() => expect(within(panel).getByRole("button", { name: "State Open" })).toBeTruthy());
    turnTo(844);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBe(panel);
    expect(within(panel).getByRole("button", { name: "State Open" })).toBeTruthy();
  });
});

describe("the chosen filters as tags", { timeout: 20_000 }, () => {
  const view = { filters: { state: ["open"], channel: ["web", "shop"], at: ["2026-11-12~2026-11-13"] } };
  const tags = () => [...document.querySelectorAll("[data-slot='tag']")].map((tag) => tag.textContent);

  it("one for each value, a date range in words", () => {
    table({ defaultView: view });
    expect(tags().slice(0, 3)).toEqual(["State: Open", "Channel: Web", "Channel: Shop"]);
    expect(tags()[3]).toMatch(/^Received: .*12.* – .*13/);
    expect(screen.getByRole("button", { name: "Filters · 4" })).toBeTruthy();
  });

  it("a range that is not one is no tag", () => {
    table({ defaultView: { filters: { at: ["foo"] } } });
    expect(tags()).toEqual([]);
    expect(screen.getByRole("button", { name: "Filters" })).toBeTruthy();
  });

  it("removing one leaves the filter's other values", async () => {
    table({ defaultView: view });
    fireEvent.click(screen.getByRole("button", { name: "Remove Channel: Web" }));
    await waitFor(() => expect(tags()).not.toContain("Channel: Web"));
    expect(onViewChange).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { ...view.filters, channel: ["shop"] } }));
  });

  it("Clear all, from two on, empties them and gives focus to the Filters button", async () => {
    table({ defaultView: { search: "", filters: { state: ["open"], channel: ["web"] } } });
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    await waitFor(() => expect(tags()).toEqual([]));
    expect(codes()).toHaveLength(3);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Filters" }));
  });
});

describe("the parts it uses", () => {
  it("TagGroup offers Clear all from three tags, or from clearAllFrom", () => {
    const items = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    const { rerender } = render(<TagGroup label="Tags" items={items} onRemove={() => {}} />);
    expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
    rerender(<TagGroup label="Tags" items={items} onRemove={() => {}} clearAllFrom={2} />);
    expect(screen.getByRole("button", { name: "Clear all" })).toBeTruthy();
  });

  it("a Drawer sheet as tall as its content has no grip; the default snaps", () => {
    const grip = () => document.querySelector("[data-slot='drawer-grip']");
    render(<Drawer isOpen position="bottom" sheetHeight="content" title="Options">Text</Drawer>);
    expect(grip()).toBeNull();
    expect(document.querySelector("[data-slot='drawer']")!.className).not.toContain("h-[50dvh]");
    cleanup();
    render(<Drawer isOpen position="bottom" title="Options">Text</Drawer>);
    expect(grip()).not.toBeNull();
  });
});
