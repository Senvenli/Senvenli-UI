import { Stack } from "@senvenli/react/layout";
import { Switch } from "@senvenli/react/selection";

// Round by default; `radius` reshapes the track and the thumb follows one step in.
export default function Example() {
  return (
    <Stack space="space-150">
      <Switch defaultSelected radius="small">Weekly summary</Switch>
      <Switch defaultSelected radius="none">Sound on new messages</Switch>
    </Stack>
  );
}
