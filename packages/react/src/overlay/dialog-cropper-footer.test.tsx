import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ImageCropper } from "../form/index";
import { DesignSystemProvider } from "../provider";
import { Dialog, Drawer, type DialogProps } from "./index";

// ImageCropper in a Dialog without actions of its own: its buttons stand in the dialog's footer band.

const NativeImage = globalThis.Image;
beforeAll(() => {
  // jsdom decodes no images: this one reports a size and loads on the next tick.
  globalThis.Image = class {
    naturalWidth = 4000;
    naturalHeight = 3000;
    onload: (() => void) | null = null;
    set src(_: string) {
      setTimeout(() => this.onload?.());
    }
  } as unknown as typeof Image;
});
afterAll(() => {
  globalThis.Image = NativeImage;
});
afterEach(cleanup);

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const show = (ui: React.ReactNode) => render(<React.StrictMode><DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider></React.StrictMode>);
const cropper = (onCancel?: () => void) => <ImageCropper src="photo.jpg" label="Cover photo" onCrop={vi.fn()} onCancel={onCancel} />;
const inDialog = (props: Partial<DialogProps>, onCancel = vi.fn()) => (
  <Dialog title="Crop" defaultOpen secondaryAction={null} {...props}>{cropper(onCancel)}</Dialog>
);

describe("ImageCropper in a Dialog", () => {
  it("puts its buttons in the footer, once, as the dialog's own actions", async () => {
    const onCancel = vi.fn();
    show(inDialog({}, onCancel));
    const footer = slot("dialog-footer")!;
    expect(within(footer).getAllByRole("button").map((button) => button.getAttribute("data-slot"))).toEqual(["dialog-secondary", "dialog-primary"]);
    expect(slot("image-cropper-actions")).toBeNull();
    // Direct children, so the footer's own rules (equal widths, stacking) apply.
    for (const button of within(footer).getAllByRole("button")) expect(button.parentElement).toBe(footer);
    fireEvent.click(within(footer).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("the save button waits for the picture there too", async () => {
    show(inDialog({}));
    const save = () => slot("dialog-footer")!.querySelector<HTMLButtonElement>("[data-slot='dialog-primary']")!;
    expect(save().disabled).toBe(true);
    await waitFor(() => expect(save().disabled).toBe(false));
  });

  it("a dialog with actions of its own keeps its footer; the cropper keeps its buttons in the body", () => {
    show(inDialog({ secondaryAction: { label: "Back" } }));
    expect(within(slot("dialog-footer")!).getAllByRole("button")).toHaveLength(1);
    expect(slot("dialog-body")!.contains(slot("image-cropper-actions"))).toBe(true);
  });

  it("the footer goes when the cropper goes, and comes back with it", () => {
    let setShown!: (shown: boolean) => void;
    function Steps() {
      const [shown, set] = React.useState(true);
      setShown = set;
      return <Dialog title="Crop" defaultOpen secondaryAction={null}>{shown ? cropper() : <p>Saved</p>}</Dialog>;
    }
    show(<Steps />);
    expect(slot("dialog-footer")).toBeTruthy();
    act(() => setShown(false));
    expect(slot("dialog-footer")).toBeNull();
    act(() => setShown(true));
    expect(within(slot("dialog-footer")!).getAllByRole("button")).toHaveLength(1);
  });

  it("two croppers: the first has the footer, the second keeps its own row", () => {
    show(<Dialog title="Crop" defaultOpen secondaryAction={null}>{cropper()}{cropper()}</Dialog>);
    expect(within(slot("dialog-footer")!).getAllByRole("button")).toHaveLength(1);
    expect(document.querySelectorAll("[data-slot='image-cropper-actions']")).toHaveLength(1);
  });

  it("in a Drawer inside the dialog, and outside any dialog, nothing changes", () => {
    const { unmount } = show(<Dialog title="Outer" defaultOpen secondaryAction={null}><Drawer title="Inner" defaultOpen>{cropper()}</Drawer></Dialog>);
    expect(slot("dialog-footer")).toBeNull();
    expect(slot("image-cropper-actions")).toBeTruthy();
    unmount();
    show(cropper(vi.fn()));
    expect(within(slot("image-cropper-actions")!).getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Cancel" }).getAttribute("data-slot")).not.toBe("dialog-secondary");
  });

  it("a dialog without actions and without a cropper still has no footer", () => {
    show(<Dialog title="Done" defaultOpen secondaryAction={null}><p>Saved</p></Dialog>);
    expect(slot("dialog-footer")).toBeNull();
  });
});
