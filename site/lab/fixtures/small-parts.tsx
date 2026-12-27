import { useEffect, useState } from "react";
import { GridList, GridListItem } from "@senvenli/react/collection";
import { TextArea } from "@senvenli/react/form";
import { Tab, TabList, TabPanel, Tabs } from "@senvenli/react/navigation";

const TABS = ["Summary", "Revenue", "Orders", "Customers", "Returns", "Payments", "Exports"];

/** Tabs mapped inline and drawn again right after the start, as a page does whose data arrives. */
function RedrawnTabs() {
  const [draws, setDraws] = useState(0);
  useEffect(() => {
    if (draws < 5) setDraws(draws + 1);
  }, [draws]);
  return (
    <Tabs defaultSelectedKey="Payments">
      <TabList aria-label="Report">{TABS.map((name) => <Tab key={name} id={name}>{name}</Tab>)}</TabList>
      {TABS.map((name) => <TabPanel key={name} id={name}>{name} {draws}</TabPanel>)}
    </Tabs>
  );
}

const fixtures: Record<string, () => React.ReactNode> = {
  tabs: () => <RedrawnTabs />,
  "one-line": () => <TextArea label="Reply" minRows={1} />,
  "two-lines": () => <TextArea label="Reply" minRows={2} />,
  number: () => (
    <GridList aria-label="Conversations">
      <GridListItem id="a" title="+1 555 010 0199" titleDir="ltr" />
    </GridList>
  ),
};

export default function SmallParts({ name }: { name: string }) {
  return <div className="p-ds-200">{fixtures[name]?.() ?? <p data-slot="lab-missing">No fixture {name}</p>}</div>;
}
