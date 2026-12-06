import * as React from "react";
import { ComponentDefaultsProvider } from "@senvenli/react";
import { Button } from "@senvenli/react/action";
import { parseDate, MonthPicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// Previous and next are separate square Buttons, 8px from the picker, with `variant="field"`: the field's border,
// fill, size and radius, so the row lines up with no override. The chevrons mirror on right-to-left pages. This
// filter always has a month, so Clear leaves the month as it is.
function MonthStepper() {
  const [month, setMonth] = React.useState(parseDate("2026-11-01"));
  return (
    <Stack direction="horizontal" space="space-100" align="end">
      <Button variant="field" iconOnly iconBefore="chevron-left" aria-label="Previous month" onPress={() => setMonth((m) => m.subtract({ months: 1 }))} />
      <MonthPicker label="Month" value={month} onChange={(next) => next && setMonth(next)} />
      <Button variant="field" iconOnly iconBefore="chevron-right" aria-label="Next month" onPress={() => setMonth((m) => m.add({ months: 1 }))} />
    </Stack>
  );
}

// The second row is the same composition under the provider's filled look.
export default function Example() {
  return (
    <Stack space="space-300">
      <MonthStepper />
      <ComponentDefaultsProvider value={{ fieldVariant: "filled" }}>
        <MonthStepper />
      </ComponentDefaultsProvider>
    </Stack>
  );
}
