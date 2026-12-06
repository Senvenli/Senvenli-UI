import { Input } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

// `variant="filled"`: a neutral fill with a soft border. `<DesignSystemProvider defaults={{ fieldVariant: "filled" }}>`
// sets it for every field in the app; a field's own `variant` still wins.
export default function Example() {
  return (
    <Stack space="space-200">
      <Input label="Full name" variant="filled" placeholder="Jordan Lee" />
      <Input type="number" label="Seats" variant="filled" defaultValue={4} />
      <Input label="Workspace" variant="filled" isDisabled defaultValue="North studio" />
    </Stack>
  );
}
