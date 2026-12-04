import { DatePicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// `radius` shapes the frame and the parts inside it; `<DesignSystemProvider defaults={{ radius }}>` sets it app-wide.
export default function Example() {
  return (
    <Stack space="space-200">
      <DatePicker label="Start date" radius="none" />
      <DatePicker label="Review date" radius="full" />
    </Stack>
  );
}
