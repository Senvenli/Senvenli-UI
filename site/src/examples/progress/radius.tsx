import { ProgressBar } from "@senvenli/react/feedback";
import { Stack } from "@senvenli/react/layout";

// Round by default; `radius` reshapes the track and the fill.
export default function Example() {
  return (
    <Stack space="space-200">
      <ProgressBar label="Uploading photos" value={62} size="large" radius="none" />
      <ProgressBar label="Syncing contacts" value={35} size="large" radius="small" />
    </Stack>
  );
}
