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

describe("toast actionPlacement", () => {
  it("end (the default): the text, then the action, then close, side by side", () => {
    page();
    act(() => {
      toast({ title: "Report shared", action: { label: "View", onPress: () => {} } });
    });
    expect(slots(theToast())).toEqual(["toast-icon", "toast-content", "toast-action", "toast-close"]);
    expect(theToast().querySelector("[data-slot='toast-body']")).toBeNull();
  });

  it("below: the text takes the row, the action sits under it at the inline end, close stays in the corner", () => {
    page();
    act(() => {
      toast({ title: "Report shared", description: "Q3 summary · 4 people", action: { label: "View", onPress: () => {} }, actionPlacement: "below" });
    });
    expect(slots(theToast())).toEqual(["toast-icon", "toast-body", "toast-close"]);
    const body = theToast().querySelector("[data-slot='toast-body']")!;
    expect(slots(body)).toEqual(["toast-content", "toast-actions"]);
    const actions = body.querySelector("[data-slot='toast-actions']")!;
    expect(actions.className).toContain("justify-end");
    expect(actions.querySelector("[data-slot='toast-action']")!.textContent).toBe("View");
  });

  it("below without an action changes nothing", () => {
    page();
    act(() => {
      toast({ title: "Report shared", actionPlacement: "below" });
    });
    expect(slots(theToast())).toEqual(["toast-icon", "toast-content", "toast-close"]);
  });

  it("the action below runs, closes the toast, and the shortcuts take the option", () => {
    page();
    const onPress = vi.fn();
    act(() => {
      toast.success("Invoice sent", { action: { label: "Open", onPress }, actionPlacement: "below" });
    });
    expect(theToast().querySelector("[data-slot='toast-body']")).not.toBeNull();
    act(() => {
      fireEvent.click(theToast().querySelector<HTMLButtonElement>("[data-slot='toast-action']")!);
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(document.querySelector("[data-slot='toast']")).toBeNull();
  });
});
