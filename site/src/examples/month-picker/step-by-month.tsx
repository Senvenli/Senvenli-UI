import * as React from "react";
import { Button } from "@senvenli/react/action";
import { parseDate, MonthPicker } from "@senvenli/react/date";
import { Stack } from "@senvenli/react/layout";

// Previous and next are the app's own Buttons, the same size as the picker so the row lines up; the chevrons
// mirror on right-to-left pages. This filter always has a month, so Clear leaves the month as it is.
export default function Example() {
  const [month, setMonth] = React.useState(parseDate("2026-11-01"));
  return (
    <Stack direction="horizontal" space="space-100" align="end">
      <Button variant="subtle" iconOnly iconBefore="chevron-left" aria-label="Previous month" onPress={() => setMonth((m) => m.subtract({ months: 1 }))} />
      <MonthPicker label="Month" value={month} onChange={(next) => next && setMonth(next)} />
      <Button variant="subtle" iconOnly iconBefore="chevron-right" aria-label="Next month" onPress={() => setMonth((m) => m.add({ months: 1 }))} />
    </Stack>
  );
}
