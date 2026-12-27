import * as React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Tab, TabList, TabPanel, Tabs } from "./index";

// An app that maps its tabs inline gives TabList new children on every render. A render that lands between a planned
// reveal and its frame must not lose it: the selected tab would stay out of view on a phone.

const NAMES = ["Summary", "Revenue", "Orders", "Customers", "Returns", "Payments"];

let frames: Map<number, FrameRequestCallback>;
let resize: (() => void) | undefined;
const nextFrame = () => act(() => {
  const due = [...frames.values()];
  frames.clear();
  due.forEach((callback) => callback(0));
});

beforeEach(() => {
  frames = new Map();
  let id = 0;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((handle) => void frames.delete(handle));
  vi.stubGlobal("ResizeObserver", class {
    targets = new Set<Element>();
    constructor(private callback: () => void) {}
    observe(element: Element) {
      this.targets.add(element);
      if (element.getAttribute("role") === "tablist") resize = this.callback;
    }
    unobserve() {}
    disconnect() {
      if (resize === this.callback) resize = undefined;
    }
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Report({ note }: { note: string }) {
  return (
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <Tabs defaultSelectedKey="returns">
        <TabList aria-label="Report">
          {NAMES.map((name) => <Tab key={name} id={name.toLowerCase()}>{name}</Tab>)}
        </TabList>
        {NAMES.map((name) => <TabPanel key={name} id={name.toLowerCase()}>{note}</TabPanel>)}
      </Tabs>
    </DesignSystemProvider>
  );
}

/** A 200px wide row of 700px of tabs, with Returns past its end. */
function narrow() {
  const row = screen.getByRole("tablist");
  Object.defineProperty(row, "clientWidth", { configurable: true, value: 200 });
  Object.defineProperty(row, "scrollWidth", { configurable: true, value: 700 });
  vi.spyOn(row, "getBoundingClientRect").mockReturnValue({ left: 0, right: 200 } as DOMRect);
  vi.spyOn(screen.getByRole("tab", { name: "Returns" }), "getBoundingClientRect").mockReturnValue({ left: 260, right: 360 } as DOMRect);
  return row;
}

describe("Tabs: a render while a reveal is planned", () => {
  it("still brings the selected tab into view", () => {
    const { rerender } = render(<Report note="first" />);
    nextFrame();
    const row = narrow();
    act(() => resize!());
    rerender(<Report note="second" />);
    expect(row.scrollLeft).toBe(0);
    nextFrame();
    // 160 to bring its end to the row's end, plus the fade's 24px (Payments comes after it).
    expect(row.scrollLeft).toBe(184);
  });

  it("a width that changed just before the render is not taken for the old one", () => {
    const { rerender } = render(<Report note="first" />);
    nextFrame();
    const row = narrow();
    rerender(<Report note="second" />);
    act(() => resize!());
    nextFrame();
    expect(row.scrollLeft).toBe(184);
  });

  it("a render alone does not move a row the reader scrolled", () => {
    const { rerender } = render(<Report note="first" />);
    nextFrame();
    const row = narrow();
    act(() => resize!());
    nextFrame();
    row.scrollLeft = 0;
    rerender(<Report note="second" />);
    act(() => resize?.());
    nextFrame();
    expect(row.scrollLeft).toBe(0);
  });

  it("plans nothing after it is gone", () => {
    const { unmount } = render(<Report note="first" />);
    nextFrame();
    narrow();
    act(() => resize!());
    unmount();
    expect(frames.size).toBe(0);
  });
});
