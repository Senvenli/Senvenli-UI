import { Checkbox } from "@senvenli/react/selection";
import { Stack } from "@senvenli/react/layout";

// The scale, sized to the box; `full` stays at `large`, so a checkbox never reads as a radio.
export default function Example() {
  return (
    <Stack direction="horizontal" space="space-300">
      <Checkbox defaultSelected radius="none">None</Checkbox>
      <Checkbox defaultSelected>Medium</Checkbox>
      <Checkbox defaultSelected radius="large">Large</Checkbox>
      <Checkbox defaultSelected radius="full">Full</Checkbox>
    </Stack>
  );
}
