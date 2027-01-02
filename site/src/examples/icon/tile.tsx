import { Icon } from "@senvenli/react/display";

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <Icon name="package" size="small" tile="square" />
      <Icon name="truck" color="information" tile="square" />
      <Icon name="circle-check" color="success" tile="circle" />
      <Icon name="triangle-alert" size="large" color="warning" tile="circle" />
    </div>
  );
}
