import { ListBox } from "@senvenli/react/selection";

// The options inside follow the list's curve.
export default function Example() {
  return (
    <ListBox
      label="Theme"
      radius="small"
      defaultSelectedKeys={["system"]}
      items={[
        { id: "light", label: "Light" },
        { id: "dark", label: "Dark" },
        { id: "system", label: "Match the system" },
      ]}
    />
  );
}
