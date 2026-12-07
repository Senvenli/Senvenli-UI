import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { BarChart, ChartAnimation } from "./index";

// A stacked BarChart diverges by sign (Recharts' stackOffset "sign"): the positive parts stack up from zero, the
// negative parts down from zero, so a negative part never draws back over a positive one (an MRR movement: new and
// expansion above, contraction and churn below). The total stands at the end of its own side.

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

type Movement = { month: string; added: number; expanded: number; lost: number };
const MOVES: Movement[] = [
  { month: "Jan", added: 300, expanded: 200, lost: -100 },
  { month: "Feb", added: 100, expanded: 50, lost: -400 },
];
const plain = (value: number) => value.toLocaleString("en-US");

function inLocale(ui: React.ReactElement) {
  return render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <ChartAnimation isEnabled={false}>{ui}</ChartAnimation>
    </DesignSystemProvider>,
  );
}

const zeroLine = () => {
  const tick = [...document.querySelectorAll(".recharts-yAxis-tick-labels text")].find((text) => text.textContent === "0")!;
  return Number(tick.getAttribute("y"));
};

describe("BarChart stacked, mixed signs", () => {
  it("the value axis spans each side from zero: up to the positive parts' sum, down to the negative parts'", () => {
    inLocale(<BarChart title="MRR movement" data={MOVES} index="month" categories={["added", "expanded", "lost"]} type="stacked" valueFormatter={plain} />);
    const ticks = [...document.querySelectorAll(".recharts-yAxis-tick-labels text")].map((tick) => Number(tick.textContent!.replace(/,/g, "")));
    // Up to 500 (300 + 200) and down to -400; in series order it would have ended at 400 and -250.
    expect(Math.max(...ticks)).toBeGreaterThanOrEqual(500);
    expect(Math.min(...ticks)).toBeLessThanOrEqual(-400);
  });

  it("negative parts are drawn below zero and positive parts above it, never over each other", () => {
    inLocale(<BarChart title="MRR movement" data={MOVES} index="month" categories={["added", "expanded", "lost"]} type="stacked" valueFormatter={plain} />);
    const zero = zeroLine();
    // Recharts gives a part below zero a negative height: its box runs from y up by that height.
    const rects = [...document.querySelectorAll(".recharts-bar-rectangle path")].map((path) => {
      const y = Number(path.getAttribute("y"));
      const end = y + Number(path.getAttribute("height"));
      return { top: Math.min(y, end), bottom: Math.max(y, end) };
    });
    expect(rects.length).toBe(6);
    // Two series above zero, one below, per month: in SVG y grows downwards.
    const above = rects.filter((rect) => rect.bottom <= zero + 1);
    const below = rects.filter((rect) => rect.top >= zero - 1);
    expect(above).toHaveLength(4);
    expect(below).toHaveLength(2);
  });

  it("horizontal: the net total stands at the end of its own side, as the total of all parts", () => {
    inLocale(
      <BarChart title="MRR movement" data={MOVES} index="month" categories={["added", "expanded", "lost"]} type="stacked" layout="horizontal" sortBy="none" valueFormatter={plain} />,
    );
    const labels = [...document.querySelectorAll(".recharts-label-list text")].map((text) => text.textContent);
    // Jan: 300 + 200 - 100 = 400 at the positive end; Feb: 100 + 50 - 400 = -250 at the negative end.
    expect(labels).toEqual(expect.arrayContaining(["400", "-250"]));
    expect(labels).toHaveLength(2);
  });

  it("positive parts only: unchanged, every part stacks up from zero", () => {
    inLocale(<BarChart title="Visits" data={[{ month: "Jan", added: 300, expanded: 200, lost: 0 }]} index="month" categories={["added", "expanded"]} type="stacked" valueFormatter={plain} />);
    const ticks = [...document.querySelectorAll(".recharts-yAxis-tick-labels text")].map((tick) => Number(tick.textContent!.replace(/,/g, "")));
    expect(Math.min(...ticks)).toBe(0);
    expect(Math.max(...ticks)).toBeGreaterThanOrEqual(500);
  });
});
