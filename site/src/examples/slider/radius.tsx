import { Slider } from "@senvenli/react/selection";

// Round by default; `radius` reshapes the thumb and the bar.
export default function Example() {
  return <Slider label="Brightness" defaultValue={60} radius="small" />;
}
