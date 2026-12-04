import { Button } from "@senvenli/react/action";
import { Text } from "@senvenli/react/display";
import { Stack } from "@senvenli/react/layout";
import { Popover } from "@senvenli/react/overlay";

// `radius` shapes the panel; `full` stops at the largest surface corner (a panel never becomes a pill).
export default function Example() {
  return (
    <Stack direction="horizontal" space="space-150">
      <Popover title="Square" radius="none" trigger={<Button>None</Button>}>
        <Text>A panel with square corners.</Text>
      </Popover>
      <Popover title="Rounder" radius="full" trigger={<Button>Full</Button>}>
        <Text>As round as a panel gets.</Text>
      </Popover>
    </Stack>
  );
}
