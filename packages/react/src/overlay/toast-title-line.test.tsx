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

const GIVE_BACK = "-my-[calc((var(--ds-size-control-compact)-1lh)/2)]";

describe("toast: close and an inline action sit on the title's first line", () => {
  it("the toast gives back the button's extra height above and below for close and an inline action", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <span>page</span>
      </DesignSystemProvider>,
    );
    act(() => {
      toast({ title: "Changes saved" });
    });
    const theToast = document.querySelector<HTMLElement>("[data-slot='toast']")!;
    expect(theToast.className).toContain(`[&>[data-slot=toast-close]]:${GIVE_BACK}`);
    expect(theToast.className).toContain(`[&>[data-slot=toast-action]]:${GIVE_BACK}`);
    // Both are direct children, so the rule reaches them; an action below the text is not.
    expect(theToast.querySelector(":scope > [data-slot='toast-close']")).not.toBeNull();
  });
});
