import * as React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { toast } from "./index";
import { clearToastsForTests } from "./toast";

beforeEach(() => act(() => clearToastsForTests()));
afterEach(() => {
  act(() => clearToastsForTests());
  cleanup();
});

const action = { label: "View", onPress: () => {} };
const theToast = () => document.querySelector<HTMLElement>("[data-slot='toast']")!;
const slots = () => Array.from(theToast().children).map((child) => child.getAttribute("data-slot"));
const side = () => {
  const row = theToast().querySelector("[data-slot='toast-actions']");
  return row ? (row.className.includes("justify-start") ? "start" : "end") : "beside";
};

function show(actionPlacement?: "inline" | "below-start" | "below-end" | "end" | "below") {
  act(() => clearToastsForTests());
  act(() => {
    toast({ title: "Report shared", action, actionPlacement });
  });
}

describe("toast actionPlacement names", () => {
  it("inline is the default: the action beside the text", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <span>page</span>
      </DesignSystemProvider>,
    );
    show();
    expect(slots()).toEqual(["toast-icon", "toast-content", "toast-action", "toast-close"]);
    show("inline");
    expect(slots()).toEqual(["toast-icon", "toast-content", "toast-action", "toast-close"]);
    expect(side()).toBe("beside");
  });

  it("below-start and below-end put it under the text, on either side", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <span>page</span>
      </DesignSystemProvider>,
    );
    show("below-start");
    expect(slots()).toEqual(["toast-icon", "toast-body", "toast-close"]);
    expect(side()).toBe("start");
    show("below-end");
    expect(side()).toBe("end");
  });

  it("the 0.4.8 names still work: end is inline, below is below-end", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <span>page</span>
      </DesignSystemProvider>,
    );
    show("end");
    expect(side()).toBe("beside");
    show("below");
    expect(side()).toBe("end");
  });
});
