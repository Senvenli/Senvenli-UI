import type { DateValue, TimeValue } from "react-aria-components";
import { CalendarDate, toCalendarDateTime, toTime } from "@internationalized/date";

import { dateMaxLabel, dateMinLabel, dateUnavailableLabel, formatDateTime, hasDsStrings, timeMaxLabel, timeMinLabel } from "../i18n";

/** What a bound names: a day, a day with its time, a month ("March 2026"), or a day of every year ("March 1"). */
export type BoundPrecision = "day" | "time" | "month" | "month-day";

export const MONTH_FORMAT: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", timeZone: "UTC" };
/** React Aria's bound format for a calendar date: numeric day, month and year. */
const DAY_FORMAT: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" };
const DATE_TIME_FORMAT: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" };
const MONTH_DAY_FORMAT: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", timeZone: "UTC" };
const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", timeZone: "UTC" };

function formatOf(precision: BoundPrecision, date: DateValue): Intl.DateTimeFormatOptions {
  if (precision === "month") return MONTH_FORMAT;
  if (precision === "month-day") return MONTH_DAY_FORMAT;
  // A bound with a time is written with it ("1.12.2026 09:00"); a date-only bound stays a date.
  return precision === "time" && "hour" in date ? DATE_TIME_FORMAT : DAY_FORMAT;
}

/**
 * The bounds and unavailable-day messages React Aria shows on its own, in the provider locale.
 * React Aria words them after the browser's language (navigator.language) on purpose, to match the browser's own
 * form messages, so a Turkish app in an English browser said "Value must be 3/1/2026 or later." These are returned
 * as the field's own validation, which React Aria shows in place of its built-in text; the conditions, the order
 * (lower bound, upper bound, unavailable) and the timing are React Aria's. A month picker names the month.
 * Only locales the app registered strings for: in any other locale this returns nothing, so React
 * Aria's own text stays, as it was before. `dateLocale` is the locale the date is written in where that is not the
 * app's (a month–day typed in the Gregorian calendar).
 */
export function boundsErrors(
  value: DateValue | null,
  bounds: { minValue?: DateValue; maxValue?: DateValue; isDateUnavailable?: (date: DateValue) => boolean },
  locale: string,
  precision: BoundPrecision,
  dateLocale = locale,
): string[] | null {
  if (value == null || !hasDsStrings(locale)) return null;
  const month = precision === "month";
  const format = (date: DateValue) => formatDateTime(dateLocale, formatOf(precision, date), date.toDate("UTC"));
  const errors: string[] = [];
  if (bounds.minValue && value.compare(bounds.minValue) < 0) errors.push(dateMinLabel(locale, format(bounds.minValue), month));
  if (bounds.maxValue && value.compare(bounds.maxValue) > 0) errors.push(dateMaxLabel(locale, format(bounds.maxValue), month));
  if (bounds.isDateUnavailable?.(value)) errors.push(dateUnavailableLabel(locale));
  return errors.length ? errors : null;
}

/**
 * A time against a bound, as React Aria compares them: a bound without a day is taken on the value's own day. Null
 * where React Aria would put today's date on the value to compare it (a bound with a day, a value without one).
 */
function compareTime(value: TimeValue, bound: TimeValue): number | null {
  if ("day" in value) return value.compare("day" in bound ? bound : toCalendarDateTime(value, bound));
  return "day" in bound ? null : value.compare(bound);
}

/** Any day does: only the time of it is written. */
const ANY_DAY = new CalendarDate(2000, 1, 1);

/**
 * {@link boundsErrors} for a time ("Value must be 9:00 or later."). A time needs sentences of its own ("le {date}" does
 * not take one), so a locale registered without `timeMin` and `timeMax` keeps React Aria's text.
 */
export function timeBoundsErrors(
  value: TimeValue | null,
  bounds: { minValue?: TimeValue; maxValue?: TimeValue },
  locale: string,
  hourCycle?: 12 | 24,
): string[] | null {
  if (value == null) return null;
  const format = (time: TimeValue) =>
    formatDateTime(
      locale,
      hourCycle ? { ...TIME_FORMAT, hour12: hourCycle === 12 } : TIME_FORMAT,
      toCalendarDateTime(ANY_DAY, "day" in time ? toTime(time) : time).toDate("UTC"),
    );
  const errors: string[] = [];
  const { minValue, maxValue } = bounds;
  if (minValue && (compareTime(value, minValue) ?? 0) < 0) {
    const message = timeMinLabel(locale, format(minValue));
    if (message === null) return null;
    errors.push(message);
  }
  if (maxValue && (compareTime(value, maxValue) ?? 0) > 0) {
    const message = timeMaxLabel(locale, format(maxValue));
    if (message === null) return null;
    errors.push(message);
  }
  return errors.length ? errors : null;
}

/** A validate result that is an error (React Aria's reading: a non-empty string or list). */
export const isError = (result: string | string[] | true | null | undefined): result is string | string[] =>
  Array.isArray(result) ? result.length > 0 : typeof result === "string" && result !== "";
