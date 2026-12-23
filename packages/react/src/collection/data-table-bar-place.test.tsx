import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableProps } from "./index";

// The bulk bar lies over the toolbar: the toolbar keeps its place (so the rows do not move) and nobody can reach it.

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Note = { id: string; title: string };
const NOTES: Note[] = [{ id: "n1", title: "Swap the lamp" }, { id: "n2", title: "Paint the fence" }];
const COLUMNS: DataTableColumn<Note>[] = [{ key: "title", header: "Note", isRowHeader: true }];

const show = (props: Partial<DataTableProps<Note>> = {}) =>
  render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <DataTable aria-label="Notes" columns={COLUMNS} rows={NOTES} bulkActions={[{ id: "done", label: "Done", onAction: async () => {} }]} {...props} />
    </DesignSystemProvider>,
  );
const toolbar = () => document.querySelector<HTMLElement>("[data-slot='toolbar']");
const bar = () => document.querySelector<HTMLElement>("[data-slot='bulk-bar']");
const pick = () => fireEvent.click(within(screen.getAllByRole("row")[1]!).getByRole("checkbox"));

describe("DataTable: the bulk bar takes the toolbar's place", () => {
  it("the toolbar is a direct child of the table and flat", () => {
    show();
    expect(toolbar()!.parentElement!.getAttribute("data-slot")).toBe("data-table");
    expect(toolbar()!.getAttribute("data-variant")).toBe("flat");
  });

  it("while the bar shows, the toolbar stays in the layout but is inert, hidden from assistive technology and invisible", () => {
    show();
    const before = toolbar();
    pick();
    expect(bar()).not.toBeNull();
    expect(toolbar()).toBe(before);
    expect(toolbar()!.hasAttribute("inert")).toBe(true);
    expect(toolbar()!.getAttribute("aria-hidden")).toBe("true");
    expect(toolbar()!.className.split(" ")).toContain("invisible");
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getAllByRole("toolbar")).toHaveLength(1);
  });

  it("clearing the selection gives the same toolbar back", () => {
    show();
    pick();
    fireEvent.click(within(bar()!).getByRole("button", { name: /Clear/ }));
    expect(bar()).toBeNull();
    expect(toolbar()!.hasAttribute("inert")).toBe(false);
    expect(toolbar()!.hasAttribute("aria-hidden")).toBe(false);
    expect(screen.getByRole("searchbox")).toBeTruthy();
  });

  it("without tools there is no toolbar behind the bar", () => {
    show({ showSearch: false });
    pick();
    expect(bar()).not.toBeNull();
    expect(toolbar()).toBeNull();
  });
});
