import { DescriptionList } from "@senvenli/react/display";

export default function Example() {
  return (
    <DescriptionList
      align="end"
      items={[
        { label: "Standing desk", value: "$480.00" },
        { label: "Delivery", value: "$35.00" },
        { label: "Discount", value: "-$48.00" },
        { label: "Total", value: "$467.00", isTotal: true },
      ]}
    />
  );
}
