import { parseDate, MonthPicker } from "@senvenli/react/date";

// A report period: the month as a word, picked from a grid of months. The value is the month's first day.
export default function Example() {
  return <MonthPicker label="Report month" name="month" defaultValue={parseDate("2026-11-01")} description="Totals cover the whole month." />;
}
