import { CalendarDate } from "@internationalized/date";
import { Button } from "@senvenli/react/action";
import { DatePicker } from "@senvenli/react/date";
import { FieldGroup, Input } from "@senvenli/react/form";
import { Select } from "@senvenli/react/selection";

const SHELVES = [
  { id: "any", label: "Any shelf" },
  { id: "low", label: "Low shelf" },
  { id: "high", label: "High shelf" },
];

// Made-up words: a search for a spot to keep a quillet.
export default function Example() {
  // A FieldGroup takes its width from its parent; this one gives it a definite width on the centred stage.
  return (
    <div className="w-[40rem] max-w-full">
      <FieldGroup aria-label="Find a quillet spot" columns="2fr 1fr 1fr auto">
        <Input label="Where" placeholder="Hall, wing or room" />
        <Select label="Shelf" items={SHELVES} defaultSelectedKey="any" />
        <DatePicker label="From" defaultValue={new CalendarDate(2026, 3, 18)} />
        <Button variant="primary">Search</Button>
      </FieldGroup>
    </div>
  );
}
