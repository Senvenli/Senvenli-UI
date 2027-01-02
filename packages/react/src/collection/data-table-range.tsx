"use client";

import * as React from "react";
import { useLocale } from "react-aria-components";
import { CalendarDate, CalendarDateTime } from "@internationalized/date";

import { Button } from "../action/button";
import { ValueFrame } from "../action/value-frame";
import { DatePicker } from "../date/public";
import { clearLabel, formatDateTime, rangeEndLabel, rangePresetsLabel, rangeStartLabel, tableFilterAllLabel } from "../i18n";
import { Field } from "../form/field";
import { Popover } from "../overlay/floating";

/**
 * A date-range filter's value: local wall-clock dates (`2026-11-12`) or date-times (`2026-11-12T14:00`), no time
 * zone; a side left out is open.
 */
export type DataTableDateRange = { start?: string; end?: string };

export type DataTableDateRangePreset = {
  id: string;
  /** "Last 24 hours". */
  label: string;
  /** Read when picked, so a range relative to now stays relative ("the last 24 hours" from this moment). */
  range: () => DataTableDateRange;
};

/** How far a range bound is compared: the date, or the date with hours and minutes. */
const LENGTH = { day: 10, hour: 16 } as const;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const isBound = (value: string) => DAY.test(value) || DATE_TIME.test(value);

/**
 * A date-range filter's value as the view holds it (`filters[key][0]`): `start~end`, a side empty when open. Use it in
 * a `query` to read the range: `parseDateRangeFilter(view.filters.at)`.
 */
export function parseDateRangeFilter(value: string | readonly string[] | null | undefined): DataTableDateRange {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string" || !raw.includes("~")) return {};
  const [start = "", end = ""] = raw.split("~");
  return { ...(isBound(start) ? { start } : {}), ...(isBound(end) ? { end } : {}) };
}

/** The view's value for a range: `start~end`, or `undefined` when both sides are open (no filter). */
export function formatDateRangeFilter(range: DataTableDateRange): string | undefined {
  const start = range.start ?? "";
  const end = range.end ?? "";
  return start || end ? `${start}~${end}` : undefined;
}

/** Whether a URL value is a range this filter can hold (`?at=2026-11-12~`); anything else is ignored. */
export function isDateRangeFilterValue(value: string): boolean {
  const range = parseDateRangeFilter(value);
  return formatDateRangeFilter(range) === value;
}

/** A row's value inside the range, compared at the filter's granularity; both ends count. */
export function inDateRange(value: string | null | undefined, range: DataTableDateRange, granularity: "day" | "hour"): boolean {
  if (!value) return false;
  const length = LENGTH[granularity];
  const own = String(value).slice(0, length);
  if (range.start && own < range.start.slice(0, length)) return false;
  if (range.end && own > range.end.slice(0, length)) return false;
  return true;
}

function toValue(text: string | undefined, granularity: "day" | "hour"): CalendarDate | CalendarDateTime | null {
  if (!text) return null;
  const [y, m, d] = text.slice(0, 10).split("-").map(Number);
  if (granularity === "day") return new CalendarDate(y!, m!, d!);
  const [h = 0, min = 0] = text.length >= 16 ? text.slice(11, 16).split(":").map(Number) : [];
  return new CalendarDateTime(y!, m!, d!, h, min);
}

function toText(value: CalendarDate | CalendarDateTime | null, granularity: "day" | "hour"): string | undefined {
  if (!value) return undefined;
  return value.toString().slice(0, LENGTH[granularity]);
}

/** A range filter's value in words, for its tag. */
export function dateRangeText(value: string, granularity: "day" | "hour", locale: string): string {
  return summary(parseDateRangeFilter(value), granularity, locale);
}

/** "12 Nov 14:00 – 15 Nov", "12 Nov –", "– 15 Nov"; the year only when it is not this year's. */
function summary(range: DataTableDateRange, granularity: "day" | "hour", locale: string): string {
  const thisYear = new Date().getFullYear();
  const format = (text: string) => {
    const value = toValue(text, text.length >= 16 ? "hour" : "day")!;
    const date = new Date(value.year, value.month - 1, value.day, "hour" in value ? value.hour : 0, "minute" in value ? value.minute : 0);
    // The package's own formatter, so the app's words (`registerLocalWords`) reach the filter too.
    return formatDateTime(locale, {
      day: "numeric",
      month: "short",
      ...(value.year !== thisYear ? { year: "numeric" } : {}),
      ...(granularity === "hour" && text.length >= 16 ? { hour: "2-digit", minute: "2-digit" } : {}),
    }, date);
  };
  const start = range.start ? format(range.start) : "";
  const end = range.end ? format(range.end) : "";
  return `${start} – ${end}`.trim();
}

/** What the trigger can show with its label above: "All", and a two-sided range in each month of this year. */
function rangeTexts(granularity: "day" | "hour", locale: string): string[] {
  const year = new Date().getFullYear();
  return [
    tableFilterAllLabel(locale),
    ...Array.from({ length: 12 }, (_, month) => {
      const day = `${year}-${String(month + 1).padStart(2, "0")}-28${granularity === "hour" ? "T22:58" : ""}`;
      return summary({ start: day, end: day }, granularity, locale);
    }),
  ];
}

export type DateRangeFilterControlProps = {
  label: string;
  /** The label is drawn above the trigger (DataTable `labels="above"`), which then shows only the range or "All". */
  labelAbove?: boolean;
  granularity: "day" | "hour";
  presets?: readonly DataTableDateRangePreset[];
  /** The view's value (`start~end`), or none. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  /** The trigger's size: `small` in the toolbar, `medium` in the phone's filter panel. */
  size?: "small" | "medium";
};

/**
 * The toolbar trigger and popover of a DataTable `type: "dateRange"` filter: quick ranges, then a start and an end
 * picker. A change applies at once when both sides are complete or empty and the end is not before the start.
 */
export function DateRangeFilterControl({ label, labelAbove = false, granularity, presets, value, onChange, size = "small" }: DateRangeFilterControlProps) {
  const { locale } = useLocale();
  const committed = parseDateRangeFilter(value);
  const [draft, setDraft] = React.useState<DataTableDateRange>(committed);
  // A value changed from outside ("Clear filters", Back) remounts the pickers at it: a field typed in part keeps its
  // typed parts on a plain value change.
  const [epoch, setEpoch] = React.useState(0);
  const last = React.useRef(value);
  React.useEffect(() => {
    if (value === last.current) return;
    last.current = value;
    setDraft(parseDateRangeFilter(value));
    setEpoch((n) => n + 1);
  }, [value]);

  const commit = (next: DataTableDateRange) => {
    setDraft(next);
    if (next.start && next.end && next.end.slice(0, LENGTH[granularity]) < next.start.slice(0, LENGTH[granularity])) return;
    const text = formatDateRangeFilter(next);
    if (text === last.current) return;
    last.current = text;
    onChange(text);
  };
  const pickPreset = (preset: DataTableDateRangePreset) => {
    const range = preset.range();
    const next = {
      ...(range.start ? { start: range.start.slice(0, LENGTH[granularity]) } : {}),
      ...(range.end ? { end: range.end.slice(0, LENGTH[granularity]) } : {}),
    };
    commit(next);
    setEpoch((n) => n + 1);
  };

  const active = Boolean(committed.start || committed.end);
  const texts = React.useMemo(() => (labelAbove ? rangeTexts(granularity, locale) : []), [labelAbove, granularity, locale]);
  const start = toValue(draft.start, granularity);
  const end = toValue(draft.end, granularity);
  const withTime = granularity === "hour";
  // With a time, an end picked as a day alone means the whole day: its time starts at 23:59.
  const endPlaceholder = withTime ? { placeholderValue: new CalendarDateTime(2000, 1, 1, 23, 59) } : {};
  const pickers = withTime
    ? {
        start: (
          <DatePicker
            granularity="hour"
            size="small"
            label={rangeStartLabel(locale)}
            value={start as CalendarDateTime | null}
            maxValue={(end as CalendarDateTime | null) ?? undefined}
            onChange={(next) => commit({ ...draft, start: toText(next, granularity) })}
          />
        ),
        end: (
          <DatePicker
            granularity="hour"
            size="small"
            label={rangeEndLabel(locale)}
            value={end as CalendarDateTime | null}
            minValue={(start as CalendarDateTime | null) ?? undefined}
            onChange={(next) => commit({ ...draft, end: toText(next, granularity) })}
            {...(endPlaceholder as object)}
          />
        ),
      }
    : {
        start: (
          <DatePicker
            size="small"
            label={rangeStartLabel(locale)}
            value={start as CalendarDate | null}
            maxValue={(end as CalendarDate | null) ?? undefined}
            onChange={(next) => commit({ ...draft, start: toText(next, granularity) })}
          />
        ),
        end: (
          <DatePicker
            size="small"
            label={rangeEndLabel(locale)}
            value={end as CalendarDate | null}
            minValue={(start as CalendarDate | null) ?? undefined}
            onChange={(next) => commit({ ...draft, end: toText(next, granularity) })}
          />
        ),
      };

  const popover = (
    <Popover
      title={label}
      trigger={
        labelAbove ? (
          <Button size={size} variant="field" iconAfter="calendar">
            {/* On a phone a long range is cut; the popover shows both ends in full. */}
            <ValueFrame className="max-w-56 sm:max-w-none" texts={texts}>
              {active ? summary(committed, granularity, locale) : tableFilterAllLabel(locale)}
            </ValueFrame>
          </Button>
        ) : (
          <Button size="small" variant={active ? "default" : "subtle"} iconBefore="calendar">
            {active ? `${label} · ${summary(committed, granularity, locale)}` : label}
          </Button>
        )
      }
    >
      {presets && presets.length > 0 && (
        <div role="group" aria-label={rangePresetsLabel(locale)} className="flex flex-wrap gap-ds-075">
          {presets.map((preset) => (
            <Button key={preset.id} size="small" onPress={() => pickPreset(preset)}>
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      <div key={epoch} className="flex flex-col gap-ds-150">
        {pickers.start}
        {pickers.end}
      </div>
      {active && (
        <div className="flex justify-end">
          <Button size="small" variant="subtle" onPress={() => { commit({}); setEpoch((n) => n + 1); }}>
            {clearLabel(locale)}
          </Button>
        </div>
      )}
    </Popover>
  );
  return labelAbove ? <Field label={label}>{popover}</Field> : popover;
}
