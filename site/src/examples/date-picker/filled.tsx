import { DatePicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

export default function Example() {
  return (
    <Stack space="space-200">
      <DatePicker label="Start date" variant="filled" />
      <DatePicker label="Period" selectionMode="range" variant="filled" />
    </Stack>
  );
}
