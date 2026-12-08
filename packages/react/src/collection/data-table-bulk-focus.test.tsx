import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableProps } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Vehicle = { id: string; plate: string; model: string };
const VEHICLES: Vehicle[] = [
  { id: "v1", plate: "PG-104-AB", model: "Corolla" },
  { id: "v2", plate: "PG-221-CD", model: "Golf" },
  { id: "v3", plate: "PG-318-EF", model: "Clio" },
];
const COLUMNS: DataTableColumn<Vehicle>[] = [
  { key: "plate", header: "Plate", isRowHeader: true },
  { key: "model", header: "Model" },
];

function inLocale(props: Partial<DataTableProps<Vehicle>>, locale = "en", dir?: "rtl") {
  return render(
    <div dir={dir}>
      <DesignSystemProvider locale={locale} navigate={vi.fn()}>
        <DataTable aria-label="Vehicles" columns={COLUMNS} rows={VEHICLES} bulkActions={[{ id: "retire", label: "Retire", onAction: async () => {} }]} {...props} />
      </DesignSystemProvider>
    </div>,
  );
}

const rowCheckbox = (index: number) => within(screen.getAllByRole("row")[index]!).getByRole("checkbox");
const bar = () => document.querySelector<HTMLElement>("[data-slot='bulk-bar']");
const grid = () => screen.getByRole("grid");

describe("DataTable: focus after the bulk bar goes", () => {
  it("Clear by pointer: focus returns to the rows, on the row focused last, never to <body>", () => {
    inLocale({});
    fireEvent.click(rowCheckbox(2));
    const clear = within(bar()!).getByRole("button", { name: /Clear/ });
    act(() => clear.focus());
    fireEvent.click(clear);
    expect(bar()).toBeNull();
    expect(document.activeElement).not.toBe(document.body);
    expect(grid().contains(document.activeElement)).toBe(true);
  });

  it("Clear by keyboard (Enter on the focused button): the same", () => {
    inLocale({});
    fireEvent.click(rowCheckbox(1));
    const clear = within(bar()!).getByRole("button", { name: /Clear/ });
    act(() => clear.focus());
    fireEvent.keyDown(clear, { key: "Enter" });
    fireEvent.keyUp(clear, { key: "Enter" });
    expect(bar()).toBeNull();
    expect(grid().contains(document.activeElement)).toBe(true);
  });

  it("a bulk action that succeeds: the bar goes and focus lands in the rows", async () => {
    const retire = vi.fn(async () => {});
    inLocale({ bulkActions: [{ id: "retire", label: "Retire", onAction: retire }] });
    fireEvent.click(rowCheckbox(1));
    const action = within(bar()!).getByRole("button", { name: "Retire" });
    act(() => action.focus());
    await act(async () => fireEvent.click(action));
    await waitFor(() => expect(bar()).toBeNull());
    expect(retire).toHaveBeenCalledWith(["v1"]);
    expect(grid().contains(document.activeElement)).toBe(true);
  });

  it("a bulk action that fails: the bar and its selection stay, so focus stays in the bar", async () => {
    inLocale({ bulkActions: [{ id: "retire", label: "Retire", onAction: async () => Promise.reject(new Error("no")) }] });
    fireEvent.click(rowCheckbox(1));
    const action = within(bar()!).getByRole("button", { name: "Retire" });
    act(() => action.focus());
    await act(async () => fireEvent.click(action));
    expect(bar()).not.toBeNull();
    expect(bar()!.contains(document.activeElement)).toBe(true);
  });

  it("focus the user moved out of the table while an action ran is left where it went", async () => {
    let finish!: () => void;
    const retire = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <button type="button">Elsewhere</button>
        <DataTable aria-label="Vehicles" columns={COLUMNS} rows={VEHICLES} bulkActions={[{ id: "retire", label: "Retire", onAction: retire }]} />
      </DesignSystemProvider>,
    );
    fireEvent.click(rowCheckbox(1));
    const action = within(bar()!).getByRole("button", { name: "Retire" });
    act(() => action.focus());
    fireEvent.click(action);
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    act(() => elsewhere.focus());
    await act(async () => finish());
    await waitFor(() => expect(bar()).toBeNull());
    expect(document.activeElement).toBe(elsewhere);
  });

  it("without a focus inside the bar, clearing the selection moves nothing", () => {
    inLocale({});
    fireEvent.click(rowCheckbox(1));
    const before = document.activeElement;
    fireEvent.click(rowCheckbox(1));
    expect(bar()).toBeNull();
    expect(document.activeElement).toBe(before);
  });

  it("RTL in ar: the same return to the rows", () => {
    inLocale({}, "ar", "rtl");
    fireEvent.click(rowCheckbox(1));
    const clear = within(bar()!).getAllByRole("button").at(-1)!;
    act(() => clear.focus());
    fireEvent.click(clear);
    expect(bar()).toBeNull();
    expect(grid().contains(document.activeElement)).toBe(true);
  });
});
