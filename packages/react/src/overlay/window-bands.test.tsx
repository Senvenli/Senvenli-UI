import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { AlertDialog, Dialog, Drawer } from "./index";

afterEach(cleanup);

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot='${name}']`);
const GROUND = "bg-ds-background-neutral/50";
const banded = (name: string, line: "border-b" | "border-t") =>
  expect(slot(name)!.className.split(" "), name).toEqual(expect.arrayContaining([GROUND, line, "border-ds-border"]));

describe("the frame of a window", () => {
  it.each(["small", "medium", "large", "fullscreen"] as const)("Dialog, %s", (size) => {
    show(<Dialog defaultOpen size={size} title="Edit" primaryAction={{ label: "Save" }}>Body</Dialog>);
    banded("dialog-header", "border-b");
    banded("dialog-footer", "border-t");
    expect(slot("dialog-body")!.className).not.toContain(GROUND);
  });

  it("has no footer band without actions", () => {
    show(<Dialog defaultOpen title="About" secondaryAction={null}>Body</Dialog>);
    banded("dialog-header", "border-b");
    expect(slot("dialog-footer")).toBeNull();
  });

  it("AlertDialog: the title in the header, the consequence in the body, which still describes it", () => {
    show(<AlertDialog defaultOpen title="Delete?" confirmLabel="Delete" requireTypedConfirmation="report" onConfirm={() => {}}>This cannot be undone.</AlertDialog>);
    banded("alert-dialog-header", "border-b");
    banded("alert-dialog-footer", "border-t");
    expect(slot("alert-dialog-header")!.textContent).toBe("Delete?");
    expect(slot("alert-dialog-body")!.contains(slot("alert-dialog-description"))).toBe(true);
    expect(slot("alert-dialog-body")!.querySelector("input")).not.toBeNull();
    const dialog = screen.getByRole("alertdialog", { name: "Delete?" });
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)!.textContent).toBe("This cannot be undone.");
  });

  it("Drawer and its question about unsaved changes", async () => {
    show(<Drawer defaultOpen title="Edit" hasUnsavedChanges footer={<button type="button">Save</button>}>Body</Drawer>);
    banded("drawer-header", "border-b");
    banded("drawer-footer", "border-t");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await screen.findByRole("alertdialog");
    banded("drawer-unsaved-title", "border-b");
    banded("drawer-unsaved-actions", "border-t");
  });
});
