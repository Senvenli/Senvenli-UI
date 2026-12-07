import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { AreaChart, BarChart, ChartAnimation, ComposedChart, LineChart } from "./index";

// `indexFormatter` names the periods and categories on the category axis too, as in the tooltip and the table:
// the data keeps its keys ("2026-03"), the axis reads "Mar 2026".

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
afterEach(cleanup);

type Row = { month: string; visits: number; trials: number };
const ROWS: Row[] = [
  { month: "2026-01", visits: 310, trials: 12 },
  { month: "2026-02", visits: 420, trials: 18 },
  { month: "2026-03", visits: 480, trials: 21 },
];
const NAMES: Record<string, string> = { "2026-01": "Jan 2026", "2026-02": "Feb 2026", "2026-03": "Mar 2026" };
const monthName = (value: unknown) => NAMES[String(value)] ?? String(value);

function inLocale(ui: React.ReactElement) {
  return render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <ChartAnimation isEnabled={false}>{ui}</ChartAnimation>
    </DesignSystemProvider>,
  );
}

const ticks = () => [...document.querySelectorAll(".recharts-cartesian-axis-tick-value")].map((tick) => tick.textContent);
const common = { title: "Visits", data: ROWS, index: "month" as const, categories: ["visits"] as ("visits" | "trials")[], indexFormatter: monthName };

describe("indexFormatter on the category axis", () => {
  it.each([
    ["AreaChart", <AreaChart key="area" {...common} />],
    ["LineChart", <LineChart key="line" {...common} />],
    ["BarChart", <BarChart key="bar" {...common} />],
    ["BarChart, horizontal", <BarChart key="bars" {...common} layout="horizontal" />],
    ["ComposedChart", <ComposedChart key="composed" title="Visits" data={ROWS} index="month" indexFormatter={monthName} bars={[{ key: "trials", axis: "left" }]} lines={[{ key: "visits", axis: "right" }]} valueFormatters={{ left: String, right: String }} />],
  ])("%s writes the periods with it", (_name, ui) => {
    inLocale(ui);
    const shown = ticks();
    expect(shown).toEqual(expect.arrayContaining(["Jan 2026", "Feb 2026", "Mar 2026"]));
    expect(shown.some((text) => text?.startsWith("2026-"))).toBe(false);
  });

  it("left out, the axis shows the index as it is", () => {
    inLocale(<AreaChart title="Visits" data={ROWS} index="month" categories={["visits"]} />);
    expect(ticks()).toEqual(expect.arrayContaining(["2026-01", "2026-02", "2026-03"]));
  });
});
