import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../action/index";
import { DesignSystemProvider } from "../provider";
import { ACTION_PAIR } from "./overlay-base";
import { AlertDialog, Dialog, Drawer } from "./index";

// jsdom has no layout: these check where the rule is set. The browser measures what it does.
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const isPair = (slot: string) => {
  const classes = document.querySelector(`[data-slot='${slot}']`)!.className.split(" ");
  return ACTION_PAIR.split(" ").every((rule) => classes.includes(rule));
};

describe("two actions stay side by side", () => {
  it.each([undefined, "Keep the project"])("AlertDialog, cancelLabel %s", (cancelLabel) => {
    show(<AlertDialog defaultOpen title="Delete?" confirmLabel="Delete the project" cancelLabel={cancelLabel} onConfirm={() => {}}>Body</AlertDialog>);
    expect(isPair("alert-dialog-footer")).toBe(true);
  });

  it.each(["small", "large", "fullscreen"] as const)("Dialog %s with a primary and a secondary action", (size) => {
    show(<Dialog defaultOpen size={size} title="Edit" primaryAction={{ label: "Save" }}>Body</Dialog>);
    expect(isPair("dialog-footer")).toBe(true);
  });

  it("the Drawer's question about unsaved changes", async () => {
    show(<Drawer defaultOpen title="Edit" hasUnsavedChanges>Body</Drawer>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await screen.findByRole("alertdialog");
    expect(isPair("drawer-unsaved-actions")).toBe(true);
  });

  it("one action, or the app's own footer, is laid out as before", () => {
    show(<Dialog defaultOpen title="Edit" secondaryAction={null} primaryAction={{ label: "Save" }}>Body</Dialog>);
    expect(isPair("dialog-footer")).toBe(false);
    cleanup();
    show(<Dialog defaultOpen title="Edit" footer={<><Button>One</Button><Button>Two</Button><Button>Three</Button></>}>Body</Dialog>);
    expect(isPair("dialog-footer")).toBe(false);
  });
});
