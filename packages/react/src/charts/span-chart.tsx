"use client";

import * as React from "react";
import { useLocale } from "react-aria-components";

import { cn } from "../utils";
import { chartFromLabel, chartNotesLabel, chartNowLabel, chartPeriodLabel, chartToLabel } from "../i18n";
import type { TableColumn } from "../collection/table";
import type { Tone } from "../tone";
import { useChartAnimation, type ChartTableProps, type ChartValueFormatter } from "./chart-parts";
import { Shell, useOnce } from "./more-charts";

export type SpanChartTone = Extract<Tone, "neutral" | "brand">;

export type SpanChartDatum = {
  /** Stable key for the row. */
  id: string;
  /** What the period is called ("Research"). */
  label: string;
  /** Where it starts on the axis: a number on your scale (a year, 2011.2; or a timestamp, with `valueFormatter`). */
  start: number;
  /** Where it ends; leave it out for a period still running, drawn to the axis end and read as "now". */
  end?: number;
  /** A line under the label, in subtle text (the names that go with it); it wraps when long. */
  detail?: string;
  /** `brand` (default) or `neutral`: two tones for the before and after of the story. */
  tone?: SpanChartTone;
};

/** One moment across every row: a dashed line with its value on top and a word either side. */
export type SpanChartReferenceLine = {
  value: number;
  /** The moment itself ("Launch", "2022"). */
  label: string;
  /** One or two words for the side before it ("Build"). */
  before?: string;
  /** One or two words for the side after it ("Operate"), in the brand color. */
  after?: string;
};

export type SpanChartProps = ChartTableProps & {
  /** What the chart shows, over it; leave it out when a card or a heading already says so. */
  title?: string;
  /** Names the chart when it has no visible `title`. */
  "aria-label"?: string;
  period?: string;
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  /** One row each, in the order given; up to about six. Rows may overlap in time. */
  data: readonly SpanChartDatum[];
  /** The axis range; from the earliest start to the latest value by default. An open period runs to `end`. */
  domain?: { start?: number; end?: number };
  /** Axis labels, on the same scale as the data; a few evenly spaced values by default. The axis end reads "now" when a period is open. */
  ticks?: readonly number[];
  referenceLine?: SpanChartReferenceLine;
  /** Writes a value: the years in the labels, the ticks and the table. The whole part by default (2011.2 → "2011"). */
  valueFormatter?: ChartValueFormatter;
  /** The point in one sentence, for screen readers; the rows with their ranges by default. */
  summary?: string;
};

const years: ChartValueFormatter = (value) => String(Math.floor(value));

/** Layout constants (px), so the plot's height is known before it is drawn. */
const LINE = 20;
const DETAIL = 16;
const TRACK = 6;
const ROW_GAP = 16;
const STACKED_ROW_GAP = 20;
/** Over the rows: the line's value, then its two words, clear of the first track. */
const TOP = 48;
const LINE_TOP = 20;
const AXIS = 16;
const AXIS_GAP = 8;
const NOTE = 16;
/** Narrower than this (the chart's own width), rows stack: the label over the track. */
const STACK_BELOW = 560;

type Row = SpanChartDatum & { open: boolean; to: number };

function rowHeight(row: Row, stacked: boolean) {
  const detail = row.detail ? 2 + DETAIL : 0;
  return stacked ? LINE + detail + 6 + TRACK : LINE + detail;
}

/** A few round values between the ends (1, 2 or 5 × a power of ten), clear of the end labels. */
function defaultTicks(start: number, end: number): number[] {
  const span = end - start;
  if (!(span > 0)) return [start];
  const raw = span / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((candidate) => candidate >= raw) ?? raw;
  const inner: number[] = [];
  for (let value = Math.ceil(start / step) * step; value < end; value += step) {
    // Clear of the end labels by three quarters of a step, so "2019" and "2020" never touch.
    if (value - start >= step * 0.75 && end - value >= step * 0.75) inner.push(value);
  }
  return [start, ...inner, end];
}

/** The chart's own width, so it stacks by its container, not the window. */
function useStacked(ref: React.RefObject<HTMLDivElement | null>) {
  const [stacked, setStacked] = React.useState(false);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const update = () => setStacked(node.clientWidth > 0 && node.clientWidth < STACK_BELOW);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return stacked;
}

/** The slow motion token in ms (0 under reduced motion, where the theme zeroes it). */
function slowDuration() {
  if (typeof document === "undefined") return 320;
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--ds-duration-slow").trim();
  const ms = raw.endsWith("ms") ? parseFloat(raw) : raw.endsWith("s") ? parseFloat(raw) * 1000 : NaN;
  return Number.isFinite(ms) ? ms : 320;
}

/**
 * Periods on one time axis, drawn to scale: one bar per row, rows free to overlap (a career, project phases,
 * contracts, product versions), with an optional `referenceLine` that splits the axis into a before and an after.
 * Not interactive apart from "Show as table" (Period, From, To, Notes); the figure is one image to screen readers,
 * named by `summary`. For moments use Timeline; for steps ahead, Stepper; for a plan with dependencies, a Gantt tool.
 */
export function SpanChart({
  title, "aria-label": ariaLabel, period, isLoading, emptyState, data, domain, ticks, referenceLine,
  valueFormatter = years, summary, ...table
}: SpanChartProps) {
  const { locale } = useLocale();
  const now = chartNowLabel(locale);
  const animate = useChartAnimation();
  const plot = React.useRef<HTMLDivElement>(null);
  const stacked = useStacked(plot);

  const usable = data.filter((item) => Number.isFinite(item.start) && (item.end === undefined || (Number.isFinite(item.end) && item.end >= item.start)));
  useOnce(usable.length < data.length, "SpanChart: a period with no finite start, or an end before its start, is left out.");
  const values = usable.flatMap((item) => (item.end === undefined ? [item.start] : [item.start, item.end]));
  if (referenceLine && Number.isFinite(referenceLine.value)) values.push(referenceLine.value);
  const start = domain?.start ?? (values.length ? Math.min(...values) : 0);
  const end = domain?.end ?? (values.length ? Math.max(...values) : 1);
  const span = end - start || 1;
  const at = (value: number) => Math.min(1, Math.max(0, (value - start) / span));
  const rows: Row[] = usable.map((item) => ({ ...item, open: item.end === undefined, to: item.end ?? end }));
  const anyOpen = rows.some((row) => row.open);
  const range = (row: Row) => `${valueFormatter(row.start)}–${row.open ? now : valueFormatter(row.to)}`;
  const tickValues = (ticks ?? defaultTicks(start, end)).filter((value) => value >= start && value <= end);
  const tickLabel = (value: number) => (anyOpen && value === end ? now : valueFormatter(value));
  const line = referenceLine && Number.isFinite(referenceLine.value) && referenceLine.value >= start && referenceLine.value <= end ? referenceLine : undefined;

  const sentence =
    summary ??
    rows.map((row) => `${row.label} ${range(row)}`).join(", ") + (line ? `. ${line.label}${line.before || line.after ? `: ${[line.before, line.after].filter(Boolean).join(" → ")}` : ""}` : "");

  const gap = stacked ? STACKED_ROW_GAP : ROW_GAP;
  // A first estimate from the line heights; the drawn content's own height replaces it once measured, since a long
  // label or detail wraps.
  const estimate =
    (line && !stacked ? TOP : 0) +
    rows.reduce((sum, row) => sum + rowHeight(row, stacked), 0) +
    Math.max(0, rows.length - 1) * gap +
    AXIS_GAP + AXIS +
    (line && stacked ? AXIS_GAP + NOTE : 0);
  const [measured, setMeasured] = React.useState<number>();
  React.useLayoutEffect(() => {
    const node = plot.current;
    if (!node) return;
    const measure = () => {
      const next = node.offsetHeight;
      if (next > 0) setMeasured((current) => (current === next ? current : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [stacked, rows.length]);
  const height = measured ?? estimate;

  // The draw-in: each bar grows from its start, one after another, at the slow motion token; then the line fades in.
  const bars = React.useRef<(HTMLElement | null)[]>([]);
  const lineRef = React.useRef<HTMLDivElement>(null);
  const played = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!animate || played.current || rows.length === 0) return;
    played.current = true;
    const duration = slowDuration();
    if (duration <= 0) return;
    bars.current.forEach((bar, index) => {
      if (typeof bar?.animate !== "function") return;
      bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration, delay: index * (duration / 4), easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "backwards" });
    });
    const after = duration + Math.max(0, rows.length - 1) * (duration / 4);
    if (typeof lineRef.current?.animate === "function") lineRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration, delay: after, fill: "backwards" });
  });

  const tableRows = rows.map((row) => ({ period: row.label, from: valueFormatter(row.start), to: row.open ? now : valueFormatter(row.to), notes: row.detail ?? "" }));
  const columns: TableColumn<(typeof tableRows)[number]>[] = [
    { key: "period", header: chartPeriodLabel(locale), isRowHeader: true },
    { key: "from", header: chartFromLabel(locale) },
    { key: "to", header: chartToLabel(locale) },
    ...(rows.some((row) => row.detail) ? [{ key: "notes" as const, header: chartNotesLabel(locale) }] : []),
  ];

  // The marker's place across the tracks: past the label column on wide layouts, in each track when stacked.
  const trackStart = "calc(var(--span-label) + var(--span-gap))";
  return (
    <Shell table={table} title={title} aria-label={ariaLabel} period={period} isLoading={isLoading} emptyState={emptyState} isEmpty={rows.length === 0} height={height} columns={columns} rows={tableRows}>
      <div
        ref={plot}
        role="img"
        aria-label={sentence}
        data-slot="span-chart"
        data-stacked={stacked || undefined}
        className="relative flex min-w-0 flex-col [--span-gap:16px] [--span-label:13rem]"
        style={{ paddingTop: line && !stacked ? TOP : 0, gap }}
      >
        {rows.map((row, index) => {
          const left = `${at(row.start) * 100}%`;
          const width = `${(at(row.to) - at(row.start)) * 100}%`;
          return (
            <div
              key={row.id}
              aria-hidden
              data-slot="span-chart-row"
              data-tone={row.tone ?? "brand"}
              className={cn("grid min-w-0 items-start", stacked ? "grid-cols-1 gap-y-[6px]" : "grid-cols-[var(--span-label)_minmax(0,1fr)] gap-x-(--span-gap)")}
            >
              <div className="flex min-w-0 flex-col">
                {/* The range follows the name, and moves under it when the column is too narrow for both. */}
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-ds-100">
                  <span data-slot="span-chart-label" className="min-w-0 text-body font-medium text-ds-text">{row.label}</span>
                  <span data-slot="span-chart-range" className="font-ds-mono text-body-small tabular-nums text-ds-text-subtle">{range(row)}</span>
                </div>
                {row.detail && <span data-slot="span-chart-detail" className="mt-[2px] text-body-small text-ds-text-subtle">{row.detail}</span>}
              </div>
              <div data-slot="span-chart-track" className={cn("relative rounded-ds-full bg-ds-background-neutral", !stacked && "mt-[7px]")} style={{ height: TRACK }}>
                <i
                  ref={(node) => {
                    bars.current[index] = node;
                  }}
                  data-slot="span-chart-bar"
                  className="absolute inset-y-0 rounded-ds-full ltr:origin-left rtl:origin-right"
                  style={{ insetInlineStart: left, width, background: row.tone === "neutral" ? "var(--ds-chart-neutral)" : "var(--ds-chart-1)" }}
                />
                {line && stacked && (
                  // Stacked, the shared line would cross the labels: each track marks the moment with a short dash.
                  <span data-slot="span-chart-tick" className="absolute -inset-y-[6px] border-s border-dashed border-ds-border-bold" style={{ insetInlineStart: `${at(line.value) * 100}%` }} />
                )}
              </div>
            </div>
          );
        })}
        {line && !stacked && (
          <div
            ref={lineRef}
            aria-hidden
            data-slot="span-chart-reference"
            className="pointer-events-none absolute border-s border-dashed border-ds-border-bold"
            style={{ top: LINE_TOP, bottom: AXIS + AXIS_GAP - 4, insetInlineStart: `calc(${trackStart} + (100% - ${trackStart}) * ${at(line.value)})` }}
          >
            <b className="absolute -top-[4px] -translate-y-full font-ds-mono text-body-small font-medium whitespace-nowrap text-ds-text ltr:-translate-x-1/2 rtl:translate-x-1/2">{line.label}</b>
            {line.before && <span className="absolute end-[8px] top-[4px] text-body-small whitespace-nowrap text-ds-text-subtle">{line.before}</span>}
            {line.after && <span className="absolute start-[8px] top-[4px] text-body-small whitespace-nowrap text-ds-text-brand">{line.after}</span>}
          </div>
        )}
        <div aria-hidden data-slot="span-chart-axis" className="relative font-ds-mono text-body-small tabular-nums text-ds-text-subtle" style={{ height: AXIS, marginInlineStart: stacked ? 0 : trackStart, marginTop: AXIS_GAP - gap }}>
          {tickValues.map((value, index) => (
            <span
              key={value}
              className={cn("absolute top-0 whitespace-nowrap", index === 0 ? "" : index === tickValues.length - 1 && value === end ? "ltr:-translate-x-full rtl:translate-x-full" : "ltr:-translate-x-1/2 rtl:translate-x-1/2")}
              style={{ insetInlineStart: `${at(value) * 100}%` }}
            >
              {tickLabel(value)}
            </span>
          ))}
        </div>
        {line && stacked && (
          <p aria-hidden data-slot="span-chart-note" className="m-0 flex min-w-0 items-center gap-ds-100 truncate text-body-small text-ds-text-subtle" style={{ height: NOTE, marginTop: AXIS_GAP - gap }}>
            <span className="h-3 shrink-0 border-s border-dashed border-ds-border-bold" />
            <span className="font-ds-mono font-medium text-ds-text">{line.label}</span>
            {line.before && <span>{line.before}</span>}
            {line.before && line.after && <span>|</span>}
            {line.after && <span className="text-ds-text-brand">{line.after}</span>}
          </p>
        )}
      </div>
    </Shell>
  );
}
