import * as React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { AreaChart, BarChart, ChartAnimation, LineChart } from "./index";

/**
 * The value axis's own formatter, and the even steps of a percent axis. One formatter wrote the axis, the
 * bar ends, the tooltip and the table, so a figure with its share ("60 · 50%") stood on the axis too.
 */

let size = { width: 640, height: 240 };
beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe(target: Element) {
      this.callback([{ target, contentRect: { ...size, top: 0, left: 0, right: size.width, bottom: size.height, x: 0, y: 0 } } as unknown as ResizeObserverEntry], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => size.width });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => size.height });
});
afterEach(() => {
  cleanup();
  size = { width: 640, height: 240 };
});

function inLocale(ui: React.ReactElement) {
  return render(
    <DesignSystemProvider locale="en-US" navigate={vi.fn()}>
      <ChartAnimation isEnabled={false}>{ui}</ChartAnimation>
    </DesignSystemProvider>,
  );
}

const yTicks = () => [...document.querySelectorAll(".recharts-yAxis-tick-labels text")].map((tick) => tick.textContent);
const xTicks = () => [...document.querySelectorAll(".recharts-xAxis-tick-labels text")].map((tick) => tick.textContent);
const barEnds = () => [...document.querySelectorAll(".recharts-label-list text")].map((label) => label.textContent);
const cells = () => within(screen.getByRole("table")).getAllByRole("cell").map((cell) => cell.textContent);

const PLANS = [
  { plan: "Starter", teams: 60 },
  { plan: "Growth", teams: 36 },
  { plan: "Enterprise", teams: 24 },
];
const withShare = (value: number) => `${value} · ${Math.round((value / 120) * 100)}%`;
const plain = (value: number) => String(value);

describe("axisValueFormatter", () => {
  it("BarChart: plain figures on the axis, the share at the bar's end and in the table", () => {
    inLocale(<BarChart title="Teams" data={PLANS} index="plan" categories={["teams"]} layout="horizontal" valueFormatter={withShare} axisValueFormatter={plain} />);
    expect(xTicks()).toContain("60");
    expect(xTicks().some((tick) => tick?.includes("%"))).toBe(false);
    expect(barEnds()).toEqual(["60 · 50%", "36 · 30%", "24 · 20%"]);
    expect(cells()).toEqual(["60 · 50%", "36 · 30%", "24 · 20%"]);
  });

  for (const [name, chart] of [
    ["AreaChart", (props: { axisValueFormatter?: typeof plain }) => <AreaChart title="Teams" data={PLANS} index="plan" categories={["teams"]} valueFormatter={withShare} {...props} />],
    ["LineChart", (props: { axisValueFormatter?: typeof plain }) => <LineChart title="Teams" data={PLANS} index="plan" categories={["teams"]} valueFormatter={withShare} {...props} />],
    ["BarChart in columns", (props: { axisValueFormatter?: typeof plain }) => <BarChart title="Teams" data={PLANS} index="plan" categories={["teams"]} valueFormatter={withShare} {...props} />],
  ] as const) {
    it(`${name}: the axis takes its own formatter, the table keeps valueFormatter`, () => {
      inLocale(chart({ axisValueFormatter: plain }));
      expect(yTicks().length).toBeGreaterThan(1);
      expect(yTicks().every((tick) => /^\d+$/.test(tick ?? ""))).toBe(true);
      expect(cells()).toEqual(["60 · 50%", "36 · 30%", "24 · 20%"]);
    });

    it(`${name}: left out, the axis is written by valueFormatter as before`, () => {
      inLocale(chart({}));
      expect(yTicks().length).toBeGreaterThan(1);
      expect(yTicks().every((tick) => tick?.includes("%"))).toBe(true);
    });
  }

  it("the axis is as wide as its own ticks need, not as valueFormatter's", () => {
    const long = (value: number) => `${value} teams this month`;
    const plotStart = () => Number(document.querySelector(".recharts-cartesian-grid line")!.getAttribute("x1"));
    inLocale(<LineChart title="Teams" data={PLANS} index="plan" categories={["teams"]} valueFormatter={long} />);
    const wide = plotStart();
    cleanup();
    inLocale(<LineChart title="Teams" data={PLANS} index="plan" categories={["teams"]} valueFormatter={long} axisValueFormatter={plain} />);
    expect(plotStart()).toBeLessThan(wide);
  });
});

describe("percent bars: an axis of even steps", () => {
  const SHARES = [
    { month: "May", a: 1, b: 2 },
    { month: "Jun", a: 5, b: 3 },
  ];
  const share = (props: Partial<React.ComponentProps<typeof BarChart>> = {}) =>
    inLocale(<BarChart {...({ title: "Share", data: SHARES, index: "month", categories: ["a", "b"], type: "percent", ...props } as React.ComponentProps<typeof BarChart>)} />);

  it("quarters by default", () => {
    share();
    expect(yTicks()).toEqual(["0%", "25%", "50%", "75%", "100%"]);
  });

  it("halves in a low chart", () => {
    size = { width: 640, height: 140 };
    share({ height: 140 });
    expect(yTicks()).toEqual(["0%", "50%", "100%"]);
  });

  it("rows: quarters, and halves where the bars have little room", () => {
    share({ layout: "horizontal" });
    expect(xTicks()).toEqual(["0%", "25%", "50%", "75%", "100%"]);
    cleanup();
    size = { width: 300, height: 240 };
    share({ layout: "horizontal" });
    expect(xTicks()).toEqual(["0%", "50%", "100%"]);
  });

  it("axisValueFormatter leaves the percents alone", () => {
    share({ axisValueFormatter: () => "x" } as never);
    expect(yTicks()).toEqual(["0%", "25%", "50%", "75%", "100%"]);
  });
});
