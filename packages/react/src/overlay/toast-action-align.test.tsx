import * as React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { toast } from "./index";
import { clearToastsForTests } from "./toast";

beforeEach(() => act(() => clearToastsForTests()));
afterEach(() => {
  act(() => clearToastsForTests());
  cleanup();
});

function page() {
  return render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <span>page</span>
    </DesignSystemProvider>,
  );
}

const theToast = () => document.querySelector<HTMLElement>("[data-slot='toast']")!;
const slots = (root: Element) => Array.from(root.children).map((child) => child.getAttribute("data-slot"));
const actionsRow = () => theToast().querySelector<HTMLElement>("[data-slot='toast-actions']")!;

describe("toast actionPlacement below-start / below-end", () => {
  it("below-start: the action under the text, lined up with it", () => {
    page();
    act(() => {
      toast({ title: "Report shared", action: { label: "View", onPress: () => {} }, actionPlacement: "below-start" });
    });
    expect(slots(theToast())).toEqual(["toast-icon", "toast-body", "toast-close"]);
    expect(slots(theToast().querySelector("[data-slot='toast-body']")!)).toEqual(["toast-content", "toast-actions"]);
    expect(actionsRow().className).toContain("justify-start");
    expect(actionsRow().className).not.toContain("justify-end");
  });

  it("below-end and below put it at the inline end", () => {
    page();
    act(() => {
      toast({ title: "Report shared", action: { label: "View", onPress: () => {} }, actionPlacement: "below-end" });
    });
    expect(actionsRow().className).toContain("justify-end");
    act(() => clearToastsForTests());
    act(() => {
      toast({ title: "Report shared", action: { label: "View", onPress: () => {} }, actionPlacement: "below" });
    });
    expect(actionsRow().className).toContain("justify-end");
  });

  it("below-start without an action changes nothing", () => {
    page();
    act(() => {
      toast({ title: "Report shared", actionPlacement: "below-start" });
    });
    expect(slots(theToast())).toEqual(["toast-icon", "toast-content", "toast-close"]);
  });

  it("the shortcuts take it, and the action still runs and closes the toast", () => {
    page();
    const onPress = vi.fn();
    act(() => {
      toast.success("Invoice sent", { action: { label: "Open", onPress }, actionPlacement: "below-start" });
    });
    expect(actionsRow().className).toContain("justify-start");
    act(() => {
      fireEvent.click(theToast().querySelector<HTMLButtonElement>("[data-slot='toast-action']")!);
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(document.querySelector("[data-slot='toast']")).toBeNull();
  });
});
