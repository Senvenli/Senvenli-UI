import { TagGroup } from "@senvenli/react/selection";

export default function Example() {
  return (
    <TagGroup
      label="Active filters"
      radius="full"
      items={[
        { id: "open", label: "Open" },
        { id: "this-week", label: "This week" },
        { id: "mine", label: "Assigned to me" },
      ]}
      onRemove={() => {}}
    />
  );
}
