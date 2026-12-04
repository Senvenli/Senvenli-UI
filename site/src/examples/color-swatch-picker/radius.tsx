import { ColorSwatchPicker } from "@senvenli/react/color";

export default function Example() {
  return (
    <ColorSwatchPicker
      label="Accent"
      radius="full"
      allowsCustom
      defaultValue="#1E63D0"
      items={[
        { value: "#1E63D0", name: "Ocean" },
        { value: "#0F8A5F", name: "Forest" },
        { value: "#C2410C", name: "Ember" },
        { value: "#7C3AED", name: "Violet" },
      ]}
    />
  );
}
