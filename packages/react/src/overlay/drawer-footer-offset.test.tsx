import * as React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Button } from "../action";
import { DRAWER_FOOTER_OFFSET } from "../layers";
import { DesignSystemProvider } from "../provider";
import { Drawer, toast, type DrawerProps } from "./index";
import { clearToastsForTests } from "./toast";

// jsdom has no layout: the footer is given a height, as a browser would measure it.
const FOOTER_HEIGHT = 64;
let heightSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  heightSpy = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.getAttribute("data-slot") === "drawer-footer" ? FOOTER_HEIGHT : 0;
  });
  act(() => clearToastsForTests());
});
afterEach(() => {
  act(() => clearToastsForTests());
  cleanup();
  heightSpy.mockRestore();
  document.documentElement.style.removeProperty(DRAWER_FOOTER_OFFSET);
});

const offset = () => document.documentElement.style.getPropertyValue(DRAWER_FOOTER_OFFSET);

function Invoice({ dir, ...props }: Partial<DrawerProps> & { dir?: "rtl" }) {
  return (
    <div dir={dir}>
      <DesignSystemProvider locale={dir ? "ar" : "en"} navigate={vi.fn()}>
        <Drawer title="Invoice INV-2038" footer={<Button variant="primary">Send reminder</Button>} {...props}>
          Outstanding for 14 days.
        </Drawer>
      </DesignSystemProvider>
    </div>
  );
}

describe("an open Drawer's footer keeps toasts clear of it", () => {
  it("at the end (the default) and at the bottom, the footer's height is published on <html> while open", () => {
    for (const position of ["end", "bottom"] as const) {
      const { unmount } = render(<Invoice defaultOpen position={position} />);
      expect(offset(), position).toBe(`${FOOTER_HEIGHT}px`);
      unmount();
      expect(offset(), position).toBe("");
    }
  });

  it("closing the drawer clears it", () => {
    const { rerender } = render(<Invoice isOpen onOpenChange={() => {}} />);
    expect(offset()).toBe(`${FOOTER_HEIGHT}px`);
    rerender(<Invoice isOpen={false} onOpenChange={() => {}} />);
    expect(offset()).toBe("");
  });

  it("a start drawer and a drawer without a footer publish nothing", () => {
    render(<Invoice defaultOpen position="start" />);
    expect(offset()).toBe("");
    cleanup();
    render(<Invoice defaultOpen footer={undefined} />);
    expect(offset()).toBe("");
  });

  it("RTL in ar: the end drawer publishes the same offset (end is the inline end, where toasts sit)", () => {
    render(<Invoice defaultOpen dir="rtl" />);
    expect(offset()).toBe(`${FOOTER_HEIGHT}px`);
  });

  it("two drawers: the larger footer wins, and one closing keeps the other's offset", () => {
    const { unmount: closeFirst } = render(<Invoice defaultOpen />);
    heightSpy.mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("data-slot") === "drawer-footer" ? 96 : 0;
    });
    const { unmount: closeSecond } = render(<Invoice defaultOpen position="bottom" />);
    expect(offset()).toBe("96px");
    closeSecond();
    expect(offset()).toBe(`${FOOTER_HEIGHT}px`);
    closeFirst();
    expect(offset()).toBe("");
  });

  it("the toast region adds the offset to its bottom, beside the floating banner's", () => {
    render(<Invoice defaultOpen />);
    act(() => {
      toast({ title: "Reminder sent", timeout: 0 });
    });
    const region = document.querySelector("[data-slot='toast-region']")!;
    const bottoms = region.className.split(/\s+/).filter((name) => /(^|:)bottom-\[/.test(name));
    expect(bottoms).toHaveLength(2);
    for (const name of bottoms) {
      expect(name).toContain("var(--ds-drawer-footer-offset,0px)");
      expect(name).toContain("var(--ds-floating-banner-offset,0px)");
    }
  });
});
