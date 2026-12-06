import { DatePicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// The same height scale as the other fields and Button: a Button of the same size beside the field lines up.
export default function Example() {
  return (
    <Stack space="space-200">
      <DatePicker label="Due date" size="small" />
      <DatePicker label="Start date" />
      <DatePicker label="Event date" size="large" />
    </Stack>
  );
}
