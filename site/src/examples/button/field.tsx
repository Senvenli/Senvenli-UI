import { ComponentDefaultsProvider } from "@senvenli/react";
import { Button } from "@senvenli/react/action";
import { Input } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

// Steps beside a field: separate square buttons 8px from it, the field's look, size and radius. The second row
// sets the filled look and the large size for everything inside, the buttons included.
function Row() {
  return (
    <Stack direction="horizontal" space="space-100" align="end">
      <Button variant="field" iconOnly iconBefore="chevron-left" aria-label="Previous week" />
      <Input label="Week" defaultValue="Week 12" />
      <Button variant="field" iconOnly iconBefore="chevron-right" aria-label="Next week" />
    </Stack>
  );
}

export default function Example() {
  return (
    <Stack space="space-300">
      <Row />
      <ComponentDefaultsProvider value={{ fieldVariant: "filled", size: "large" }}>
        <Row />
      </ComponentDefaultsProvider>
    </Stack>
  );
}
