import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { AreaChart, BarChart, ChartAnimation, ComposedChart, LineChart } from "./index";

// `colors` gives a series a chart token by name (a meaning in color: new in the brand color, churned in a dark
// neutral). A series left out keeps its color from the order; the legend follows; an unknown key warns once.

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
  // jsdom has no layout: the observer reports a 640×240 box, as a browser would for the chart's frame.
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe(target: Element) {
      this.callback([{ target, contentRect: { width: 640, height: 240, top: 0, left: 0, right: 640, bottom: 240, x: 0, y: 0 } } as unknown as ResizeObserverEntry], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 640 });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => 240 });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

type Move = { month: string; added: number; grown: number; shrunk: number; lost: number; lastYear: number };
const MOVES: Move[] = [
  { month: "Jan", added: 300, grown: 120, shrunk: -40, lost: -90, lastYear: 250 },
  { month: "Feb", added: 260, grown: 90, shrunk: -60, lost: -120, lastYear: 240 },
];

function inLocale(ui: React.ReactElement) {
  return render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <ChartAnimation isEnabled={false}>{ui}</ChartAnimation>
    </DesignSystemProvider>,
  );
}

/** The fill of each series' bars, by series name, as drawn. */
const barFills = () =>
  Object.fromEntries(
    [...document.querySelectorAll(".recharts-bar-rectangle path")].map((path) => [path.getAttribute("name"), path.getAttribute("fill")]),
  );

const STACK = ["added", "grown", "shrunk", "lost"] as const;

describe("chart colors", () => {
  it("BarChart: each named series takes its token", () => {
    inLocale(
      <BarChart
        title="Movement"
        data={MOVES}
        index="month"
        type="stacked"
        categories={[...STACK]}
        colors={{ added: "chart-1", grown: "chart-1-subtle", shrunk: "chart-neutral-subtle", lost: "chart-neutral-bold" }}
      />,
    );
    expect(barFills()).toEqual({
      added: "var(--ds-chart-1)",
      grown: "var(--ds-chart-1-subtle)",
      shrunk: "var(--ds-chart-neutral-subtle)",
      lost: "var(--ds-chart-neutral-bold)",
    });
  });

  it("a series left out keeps its color from the order, as if none were named", () => {
    inLocale(<BarChart title="Movement" data={MOVES} index="month" categories={["added", "grown", "shrunk"]} colors={{ grown: "chart-neutral-bold" }} />);
    expect(barFills()).toEqual({ added: "var(--ds-chart-1)", grown: "var(--ds-chart-neutral-bold)", shrunk: "var(--ds-chart-3)" });
  });

  it("stacked parts given tones keep a 1px surface edge; without colors the stack is drawn as before", () => {
    inLocale(<BarChart title="Movement" data={MOVES} index="month" type="stacked" categories={[...STACK]} colors={{ grown: "chart-1-subtle" }} />);
    const edged = [...document.querySelectorAll(".recharts-bar-rectangle path")];
    expect(edged.every((path) => path.getAttribute("stroke") === "var(--ds-surface-raised)")).toBe(true);
    cleanup();
    inLocale(<BarChart title="Movement" data={MOVES} index="month" type="stacked" categories={[...STACK]} />);
    expect([...document.querySelectorAll(".recharts-bar-rectangle path")].some((path) => path.getAttribute("stroke") === "var(--ds-surface-raised)")).toBe(false);
  });

  it("the legend keys follow the chosen tokens", () => {
    inLocale(<BarChart title="Movement" data={MOVES} index="month" type="stacked" categories={[...STACK]} colors={{ added: "chart-1", lost: "chart-neutral-bold" }} />);
    const key = (name: string) =>
      [...document.querySelectorAll("[data-slot='chart-legend-item']")].find((item) => item.textContent === name)?.querySelector<HTMLElement>("[data-slot='chart-legend-key']");
    expect(key("added")?.getAttribute("style")).toContain("var(--ds-chart-1)");
    expect(key("lost")?.getAttribute("style")).toContain("var(--ds-chart-neutral-bold)");
  });

  it("AreaChart and LineChart: the series and the comparison take their tokens", () => {
    inLocale(<AreaChart title="Added" data={MOVES} index="month" categories={["added"]} comparison="lastYear" colors={{ added: "chart-2", lastYear: "chart-neutral-bold" }} />);
    expect(document.querySelector(".recharts-area-curve")?.getAttribute("stroke")).toBe("var(--ds-chart-2)");
    expect([...document.querySelectorAll(".recharts-line-curve")].map((line) => line.getAttribute("stroke"))).toContain("var(--ds-chart-neutral-bold)");
    cleanup();
    inLocale(<LineChart title="Added" data={MOVES} index="month" categories={["added", "grown"]} colors={{ grown: "chart-5" }} />);
    expect([...document.querySelectorAll(".recharts-line-curve")].map((line) => line.getAttribute("stroke"))).toEqual(["var(--ds-chart-1)", "var(--ds-chart-5)"]);
  });

  it("ComposedChart: a named bar or line takes its token, the rest keep the design's order", () => {
    inLocale(
      <ComposedChart
        title="Added and rate"
        data={MOVES}
        index="month"
        bars={[{ key: "added", axis: "left" }]}
        lines={[{ key: "grown", axis: "right" }]}
        valueFormatters={{ left: String, right: String }}
        colors={{ added: "chart-1-subtle" }}
      />,
    );
    expect(document.querySelector(".recharts-bar-rectangle path")?.getAttribute("fill")).toBe("var(--ds-chart-1-subtle)");
    expect(document.querySelector(".recharts-line-curve")?.getAttribute("stroke")).toBe("var(--ds-chart-1)");
  });

  it("an unknown key warns once in development, naming it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const typo = { adddd: "chart-2" } as unknown as React.ComponentProps<typeof BarChart<Move>>["colors"];
    inLocale(<BarChart title="Movement" data={MOVES} index="month" categories={["added"]} colors={typo} />);
    const calls = warn.mock.calls.map((call) => String(call[0])).filter((message) => message.includes("colors"));
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('"adddd"');
  });
});
