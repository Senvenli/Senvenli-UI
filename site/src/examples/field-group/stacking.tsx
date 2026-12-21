import { Button } from "@senvenli/react/action";
import { FieldGroup, Input } from "@senvenli/react/form";
import { Select } from "@senvenli/react/selection";

const KINDS = [
  { id: "round", label: "Round" },
  { id: "flat", label: "Flat" },
];

// Measured on the group itself, not the viewport: in this narrow box it stacks even on a wide screen.
export default function Example() {
  return (
    <div className="w-96 max-w-full">
      <FieldGroup aria-label="Find a quillet" stackBelow="30rem">
        <Input label="Where" placeholder="Hall, wing or room" />
        <Select label="Kind" items={KINDS} defaultSelectedKey="round" />
        <Button variant="primary">Search</Button>
      </FieldGroup>
    </div>
  );
}
