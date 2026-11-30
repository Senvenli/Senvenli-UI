import { Text } from "@senvenli/react/display";
import { Stack } from "@senvenli/react/layout";
import { SegmentedControl, Tabs } from "@senvenli/react/navigation";

const items = [
  { id: "overview", label: "Overview", panel: <Text>The summary of this project.</Text> },
  { id: "activity", label: "Activity", panel: <Text>The latest changes.</Text> },
  { id: "files", label: "Files", panel: <Text>Shared documents.</Text> },
];

// `radius` shapes the boxed tabs and their sliding fill; the segmented track keeps its segments concentric.
export default function Example() {
  return (
    <Stack space="space-400">
      <Tabs aria-label="Project" variant="pills" radius="full" items={items} />
      <SegmentedControl label="Period" radius="full" items={[{ id: "day", label: "Day" }, { id: "week", label: "Week" }, { id: "month", label: "Month" }]} />
    </Stack>
  );
}
