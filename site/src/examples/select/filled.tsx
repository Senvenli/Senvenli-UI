import { Select } from "@senvenli/react/selection";
import { Stack } from "@senvenli/react/layout";

const SITES = [
  { id: "north", label: "North depot" },
  { id: "river", label: "River yard" },
  { id: "harbour", label: "Harbour office" },
];

// The same `variant` as the other fields, so a filter row reads as one standard.
export default function Example() {
  return (
    <Stack space="space-200">
      <Select label="Site" variant="filled" items={SITES} placeholder="All sites" />
      <Select label="Sites" variant="filled" selectionMode="multiple" items={SITES} defaultSelectedKeys={["north"]} />
    </Stack>
  );
}
