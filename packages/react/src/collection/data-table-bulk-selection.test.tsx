import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Dialog } from "../overlay";
import { DesignSystemProvider } from "../provider";
import { DataTable, type DataTableColumn, type DataTableHandle } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

type Entry = { id: string; ref: string };
const ENTRIES: Entry[] = Array.from({ length: 6 }, (_, index) => ({ id: `e${index + 1}`, ref: `EV-${101 + index}` }));
const COLUMNS: DataTableColumn<Entry>[] = [{ key: "ref", header: "Event", isRowHeader: true }];

// The bar's own count, not its copy for screen readers.
const counted = () => screen.queryAllByText(/^\d+ selected$/)[0]?.textContent;
const pick = (name: string) => fireEvent.click(within(screen.getByRole("row", { name: new RegExp(name) })).getByRole("checkbox"));
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en">{ui}</DesignSystemProvider>);

describe("a bulk action without its spinner", () => {
  function setup(showSpinner?: boolean) {
    let settle = () => {};
    const onAction = vi.fn(() => new Promise<void>((resolve) => { settle = resolve; }));
    show(
      <DataTable
        aria-label="Events"
        rows={ENTRIES}
        columns={COLUMNS}
        bulkActions={[
          { id: "edit", label: "Edit", onAction, showSpinner },
          { id: "send", label: "Send", onAction: () => undefined },
        ]}
      />,
    );
    pick("EV-101");
    return { onAction, finish: () => act(async () => settle()) };
  }

  it("keeps the label, ignores a second press and holds the other actions", async () => {
    const { onAction, finish } = setup(false);
    const edit = screen.getByRole("button", { name: "Edit" });
    await act(async () => void fireEvent.click(edit));
    expect(edit.getAttribute("data-pending")).toBeNull();
    expect(edit.querySelector('[role="progressbar"]')).toBeNull();
    expect((edit as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
    await act(async () => void fireEvent.click(edit));
    expect(onAction).toHaveBeenCalledTimes(1);
    await finish();
    expect(counted()).toBeUndefined();
  });

  it("shows the spinner by default", async () => {
    setup();
    const edit = screen.getByRole("button", { name: "Edit" });
    await act(async () => void fireEvent.click(edit));
    expect(edit.getAttribute("data-pending")).toBe("true");
  });

  it("takes the focus back when the dialog it opened closes", async () => {
    function App() {
      const [done, setDone] = React.useState<(() => void) | null>(null);
      return (
        <>
          <DataTable
            aria-label="Events"
            rows={ENTRIES}
            columns={COLUMNS}
            bulkActions={[
              {
                id: "edit",
                label: "Edit",
                showSpinner: false,
                // Closed without saving: rejected, so the selection stays.
                onAction: () => new Promise<void>((_, reject) => setDone(() => () => reject(new Error("closed")))),
              },
            ]}
          />
          <Dialog
            isOpen={done !== null}
            onOpenChange={(open) => {
              if (open) return;
              done?.();
              setDone(null);
            }}
            title="Edit events"
          >
            Fields
          </Dialog>
        </>
      );
    }
    show(<App />);
    pick("EV-101");
    const edit = screen.getByRole("button", { name: "Edit" });
    edit.focus();
    await act(async () => void fireEvent.click(edit));
    await act(async () => void fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" }));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 60)));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit" }));
    expect(counted()).toBe("1 selected");
  });
});

describe("ref.current.deselect()", () => {
  function setup() {
    const ref = React.createRef<DataTableHandle>();
    const onAction = vi.fn();
    const query = vi.fn(async (view: { page: number; pageSize: number }) => ({
      rows: ENTRIES.slice((view.page - 1) * view.pageSize, view.page * view.pageSize),
      total: ENTRIES.length,
    }));
    show(
      <DataTable ref={ref} aria-label="Events" query={query} columns={COLUMNS} pageSize={3} bulkActions={[{ id: "send", label: "Send", onAction }]} />,
    );
    return { ref, onAction };
  }

  it("drops a deleted row and keeps rows picked on another page", async () => {
    const { ref, onAction } = setup();
    await screen.findByRole("row", { name: /EV-101/ });
    pick("EV-101");
    pick("EV-102");
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    await screen.findByRole("row", { name: /EV-104/ });
    pick("EV-104");
    expect(counted()).toBe("3 selected");
    act(() => ref.current!.deselect(["e1", "not-selected"]));
    expect(counted()).toBe("2 selected");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Send" })));
    expect(onAction).toHaveBeenCalledWith(["e2", "e4"]);
  });

  it("closes the bulk bar with the last row", async () => {
    const { ref } = setup();
    await screen.findByRole("row", { name: /EV-101/ });
    pick("EV-101");
    act(() => ref.current!.deselect(["e1"]));
    expect(counted()).toBeUndefined();
  });
});
