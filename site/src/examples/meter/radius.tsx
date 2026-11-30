import { Meter } from "@senvenli/react/feedback";

// `radius` shapes each segment; `full` turns them into pills.
export default function Example() {
  return <Meter label="Storage" value={6} maxValue={10} valueLabel="6 GB of 10 GB" radius="full" />;
}
