import { parseDate, MonthPicker } from "@senvenli/react/date";

// Statements exist from March 2025 to this year's December; a bound anywhere in a month allows that month.
export default function Example() {
  return (
    <MonthPicker
      label="Statement month"
      defaultValue={parseDate("2026-06-01")}
      minValue={parseDate("2025-03-15")}
      maxValue={parseDate("2026-12-01")}
    />
  );
}
