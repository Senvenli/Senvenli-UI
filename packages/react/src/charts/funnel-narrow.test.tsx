import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { EmptyState } from "../feedback/index";
import { FunnelChart, ScatterChart } from "./index";

let width = 800;
let resize: () => void = () => {};
beforeEach(() => {
  const observers = new Set<() => void>();
  resize = () => observers.forEach((run) => run());
  vi.stubGlobal("ResizeObserver", class {
    run: () => void;
    constructor(callback: (entries: unknown[]) => void) {
      this.run = () => callback([{ contentRect: { width, height: 200 } }]);
    }
    observe() { observers.add(this.run); }
    unobserve() {}
    disconnect() { observers.delete(this.run); }
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => width });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientWidth;
});

const STEPS = [{ name: "Visited the store", value: 200 }, { name: "Placed an order", value: 50 }];
const funnel = (isLoading = false) => (
  <DesignSystemProvider>
    <FunnelChart title="Checkout" steps={STEPS} isLoading={isLoading} />
  </DesignSystemProvider>
);
const isStacked = (root: ParentNode) => root.querySelector("[data-slot='funnel']")!.hasAttribute("data-stacked");
const plotHeight = (root: ParentNode) => root.querySelector<HTMLElement>("[data-slot='chart-plot']")!.style.height;

describe("FunnelChart in a narrow place", () => {
  it("keeps the names beside the bars with room, and puts them above below 400px", () => {
    width = 800;
    const { container } = render(funnel());
    expect(isStacked(container)).toBe(false);
    expect(plotHeight(container)).toBe("64px");
    width = 300;
    act(() => resize());
    expect(isStacked(container)).toBe(true);
    expect(plotHeight(container)).toBe("88px");
    width = 400;
    act(() => resize());
    expect(isStacked(container)).toBe(false);
  });

  it("knows its width when the data comes after loading", () => {
    width = 300;
    const { container, rerender } = render(funnel(true));
    rerender(funnel());
    expect(isStacked(container)).toBe(true);
  });
});

describe("ScatterChart with its own empty state", () => {
  const scatter = (data: { name: string; x: number; y: number }[]) => (
    <DesignSystemProvider>
      <ScatterChart title="Orders" data={data} name="name" x="x" y="y" xLabel="Size" yLabel="Price" emptyState={<EmptyState size="small" icon="chart-column" title="Nothing yet" />} />
    </DesignSystemProvider>
  );
  it("shows the plot when there is data, and the state only without", () => {
    const { container, rerender } = render(scatter([{ name: "A", x: 1, y: 2 }, { name: "B", x: 2, y: 3 }]));
    expect(container.querySelector("[data-slot='chart-plot']")).toBeTruthy();
    expect(container.textContent).not.toContain("Nothing yet");
    rerender(scatter([]));
    expect(container.textContent).toContain("Nothing yet");
  });
});
