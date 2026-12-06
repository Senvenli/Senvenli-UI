import { parseDate, MonthPicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// The same height scale as the other fields and Button.
export default function Example() {
  return (
    <Stack space="space-200">
      <MonthPicker label="Small" size="small" defaultValue={parseDate("2026-04-01")} />
      <MonthPicker label="Medium" defaultValue={parseDate("2026-04-01")} />
      <MonthPicker label="Large" size="large" defaultValue={parseDate("2026-04-01")} />
    </Stack>
  );
}
