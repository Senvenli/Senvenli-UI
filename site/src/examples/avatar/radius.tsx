import { Avatar } from "@senvenli/react/display";
import { Stack } from "@senvenli/react/layout";

// `radius` sets the corners over `shape`; only this prop changes them (a provider default leaves avatars as designed).
export default function Example() {
  return (
    <Stack direction="horizontal" space="space-150" align="center">
      <Avatar name="Ada Park" size="large" radius="large" />
      <Avatar name="Leo Varga" size="large" radius="medium" />
      <Avatar name="Northwind" shape="square" size="large" radius="full" />
    </Stack>
  );
}
