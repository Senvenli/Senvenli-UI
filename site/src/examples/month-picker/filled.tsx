import { parseDate, MonthPicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// A neutral fill with a soft border, for a filter row on a plain background.
export default function Example() {
  return (
    <Stack direction="horizontal" space="space-150" align="end" wrap>
      <MonthPicker label="From" variant="filled" defaultValue={parseDate("2026-01-01")} />
      <MonthPicker label="To" variant="filled" />
    </Stack>
  );
}
