import { Button } from "@senvenli/react/action";
import { Menu } from "@senvenli/react/overlay";

// The rows inside follow the panel's curve.
export default function Example() {
  return (
    <Menu
      radius="small"
      trigger={<Button iconAfter="chevron-down">Actions</Button>}
      items={[
        { id: "rename", label: "Rename", icon: "pencil" },
        { id: "duplicate", label: "Duplicate", icon: "copy" },
        { id: "archive", label: "Archive", icon: "archive" },
      ]}
    />
  );
}
