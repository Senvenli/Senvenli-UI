import { CalendarDate } from "@internationalized/date";
import { Button } from "@senvenli/react/action";
import { DatePicker } from "@senvenli/react/date";
import { Toolbar, ToolbarSpacer } from "@senvenli/react/layout";
import { Select } from "@senvenli/react/selection";

const COMPARE = [
  { id: "previous", label: "Previous period" },
  { id: "year", label: "Same period last year" },
  { id: "none", label: "No comparison" },
];

export default function Example() {
  return (
    <div className="w-[40rem] max-w-full">
      <Toolbar aria-label="Report controls">
        <DatePicker
          selectionMode="range"
          aria-label="Report period"
          size="small"
          defaultValue={{ start: new CalendarDate(2026, 3, 2), end: new CalendarDate(2026, 3, 18) }}
          timeZone="America/New_York"
        />
        <Select aria-label="Compare with" size="small" items={COMPARE} defaultSelectedKey="previous" />
        <ToolbarSpacer />
        <Button size="small" iconBefore="filter">Filter</Button>
      </Toolbar>
    </div>
  );
}
