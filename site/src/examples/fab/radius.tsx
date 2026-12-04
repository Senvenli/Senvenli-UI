import { Fab } from "@senvenli/react/action";
import { Stack } from "@senvenli/react/layout";

// Round by default; only its own `radius` changes it (a provider default leaves it round).
export default function Example() {
  return (
    <Stack direction="horizontal" space="space-200">
      <Fab iconBefore="plus" placement="inline" radius="large">New order</Fab>
      <Fab iconBefore="plus" placement="inline" radius="medium" iconOnly>New order</Fab>
    </Stack>
  );
}
