import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { ChartAnimation, SpanChart, type SpanChartDatum } from "./index";

let width = 760;
beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => width });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  width = 760;
});

const inLocale = (ui: React.ReactElement, locale = "en") =>
  render(
    <DesignSystemProvider locale={locale} navigate={vi.fn()}>
      <ChartAnimation isEnabled={false}>{ui}</ChartAnimation>
    </DesignSystemProvider>,
  );

const PHASES: SpanChartDatum[] = [
  { id: "build", label: "Build", start: 2020, end: 2022, tone: "neutral", detail: "Prototype, beta" },
  { id: "launch", label: "Launch", start: 2022, end: 2023 },
  { id: "operate", label: "Operate", start: 2023 },
];
const bars = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot='span-chart-bar']"));
const pct = (value: string) => Number(parseFloat(value).toFixed(3));

describe("SpanChart", () => {
  it("draws each period to scale on one axis; an open period runs to the axis end", () => {
    inLocale(<SpanChart title="Phases" data={PHASES} domain={{ start: 2020, end: 2024 }} />);
    const [build, launch, operate] = bars();
    expect([pct(build!.style.insetInlineStart), pct(build!.style.width)]).toEqual([0, 50]);
    expect([pct(launch!.style.insetInlineStart), pct(launch!.style.width)]).toEqual([50, 25]);
    expect([pct(operate!.style.insetInlineStart), pct(operate!.style.width)]).toEqual([75, 25]);
  });

  it("writes ranges with the formatter (the whole year by default) and the open end as now", () => {
    inLocale(<SpanChart title="Phases" data={[{ id: "a", label: "Alpha", start: 2011.2, end: 2019.7 }, ...PHASES.slice(2)]} />);
    const ranges = Array.from(document.querySelectorAll("[data-slot='span-chart-range']")).map((node) => node.textContent);
    expect(ranges).toEqual(["2011–2019", "2023–now"]);
    const axis = document.querySelector("[data-slot='span-chart-axis']")!;
    expect(axis.lastElementChild!.textContent).toBe("now");
    expect(axis.firstElementChild!.textContent).toBe("2011");
  });

  it("uses a custom valueFormatter everywhere", () => {
    inLocale(<SpanChart title="Q" data={[{ id: "q", label: "Pilot", start: 1, end: 3 }]} valueFormatter={(value) => `Q${value}`} defaultTableOpen />);
    expect(screen.getAllByRole("row").slice(1).map((row) => row.textContent)).toEqual(["PilotQ1Q3"]);
  });

  it("the tones map to the chart tokens: brand by default, neutral on request", () => {
    inLocale(<SpanChart title="Phases" data={PHASES} />);
    const [build, launch] = bars();
    expect(build!.style.background).toBe("var(--ds-chart-neutral)");
    expect(launch!.style.background).toBe("var(--ds-chart-1)");
  });

  it("is one image to screen readers, named by the rows and the reference line; a summary replaces it", () => {
    inLocale(<SpanChart title="Phases" data={PHASES} referenceLine={{ value: 2022, label: "2022", before: "Build", after: "Operate" }} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Build 2020–2022, Launch 2022–2023, Operate 2023–now. 2022: Build → Operate");
    cleanup();
    inLocale(<SpanChart title="Phases" data={PHASES} summary="Two years of building, then running it." />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Two years of building, then running it.");
  });

  it("draws the reference line across the tracks with its value and words", () => {
    inLocale(<SpanChart title="Phases" data={PHASES} referenceLine={{ value: 2022, label: "2022", before: "Build", after: "Operate" }} />);
    const reference = document.querySelector("[data-slot='span-chart-reference']")!;
    expect(reference.textContent).toBe("2022BuildOperate");
    expect(document.querySelector("[data-slot='span-chart-note']")).toBeNull();
  });

  it("stacked (narrow), each track marks the moment and a note under the chart says it", () => {
    width = 420;
    inLocale(<SpanChart title="Phases" data={PHASES} referenceLine={{ value: 2022, label: "2022", before: "Build", after: "Operate" }} />);
    expect(document.querySelector("[data-slot='span-chart']")!.hasAttribute("data-stacked")).toBe(true);
    expect(document.querySelector("[data-slot='span-chart-reference']")).toBeNull();
    expect(document.querySelectorAll("[data-slot='span-chart-tick']")).toHaveLength(3);
    expect(document.querySelector("[data-slot='span-chart-note']")!.textContent).toBe("2022Build|Operate");
  });

  it("the table lists Period, From, To and Notes", () => {
    inLocale(<SpanChart title="Phases" data={PHASES} defaultTableOpen />);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Period", "From", "To", "Notes"]);
    expect(screen.getAllByRole("row").slice(1).map((row) => row.textContent)).toEqual(["Build20202022Prototype, beta", "Launch20222023", "Operate2023now"]);
  });

  it("warns once and leaves out a period with no start, or one that ends before it starts", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    inLocale(<SpanChart title="Phases" data={[...PHASES, { id: "bad", label: "Bad", start: 2024, end: 2020 }, { id: "nan", label: "NaN", start: Number.NaN }]} />);
    expect(bars()).toHaveLength(3);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state with no usable periods", () => {
    inLocale(<SpanChart title="Phases" data={[]} />);
    expect(document.querySelector("[data-slot='span-chart']")).toBeNull();
    expect(document.querySelector("[data-slot='chart-empty']")).toBeTruthy();
  });
});
