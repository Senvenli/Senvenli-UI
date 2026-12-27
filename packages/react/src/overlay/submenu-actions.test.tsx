import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../action/index";
import { DesignSystemProvider } from "../provider";
import { ContextMenu, ContextMenuTrigger, Menu, MenuItem, MenuSubmenu, type MenuEntry } from "./index";

// Choosing an item inside a submenu runs the menu's own onAction and closes the whole menu.

if (!globalThis.CSS?.escape) {
  (globalThis as { CSS?: { escape?: (value: string) => string } }).CSS = {
    ...(globalThis.CSS ?? {}),
    escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`),
  };
}

afterEach(cleanup);

const ITEMS: MenuEntry[] = [
  { id: "edit", label: "Edit" },
  { id: "move", label: "Move to", children: [{ id: "archive", label: "Archive" }, { id: "trash", label: "Trash" }] },
];

const wrap = (ui: React.ReactElement) => <DesignSystemProvider>{ui}</DesignSystemProvider>;

function press(key: string, target: Element) {
  fireEvent.keyDown(target, { key });
  fireEvent.keyUp(target, { key });
}

async function openSubmenu() {
  const opener = await screen.findByRole("menuitem", { name: "Move to" });
  act(() => opener.focus());
  press("ArrowRight", opener);
  return screen.findByRole("menuitem", { name: "Archive" });
}

describe("an item in a submenu", () => {
  it("runs onAction once with its id and closes the menu, by mouse", async () => {
    const onAction = vi.fn();
    render(wrap(<Menu trigger={<Button>Actions</Button>} items={ITEMS} onAction={onAction} />));
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await openSubmenu());
    expect(onAction.mock.calls.map(([id]) => id)).toEqual(["archive"]);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("runs onAction with its id and closes the menu, by keyboard", async () => {
    const onAction = vi.fn();
    render(wrap(<Menu trigger={<Button>Actions</Button>} items={ITEMS} onAction={onAction} />));
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const archive = await openSubmenu();
    act(() => archive.focus());
    press("Enter", archive);
    expect(onAction.mock.calls.map(([id]) => id)).toEqual(["archive"]);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("works in a menu composed from parts", async () => {
    const onAction = vi.fn();
    render(
      wrap(
        <Menu trigger={<Button>Actions</Button>} onAction={onAction}>
          <MenuSubmenu id="move" label="Move to">
            <MenuItem id="archive">Archive</MenuItem>
          </MenuSubmenu>
        </Menu>,
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await openSubmenu());
    expect(onAction.mock.calls.map(([id]) => id)).toEqual(["archive"]);
  });

  it("does nothing when its id is in disabledKeys", async () => {
    const onAction = vi.fn();
    render(wrap(<Menu trigger={<Button>Actions</Button>} items={ITEMS} onAction={onAction} disabledKeys={["archive"]} />));
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const archive = await openSubmenu();
    expect(archive.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(archive);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("runs onAction and closes a ContextMenu", async () => {
    const onAction = vi.fn();
    render(
      wrap(
        <ContextMenu aria-label="Row actions" onAction={onAction}>
          <ContextMenuTrigger>
            <div>Row</div>
          </ContextMenuTrigger>
          <MenuSubmenu id="move" label="Move to">
            <MenuItem id="archive">Archive</MenuItem>
          </MenuSubmenu>
        </ContextMenu>,
      ),
    );
    act(() => {
      fireEvent.contextMenu(screen.getByText("Row"), { clientX: 10, clientY: 10 });
    });
    fireEvent.click(await openSubmenu());
    expect(onAction.mock.calls.map(([id]) => id)).toEqual(["archive"]);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
});
