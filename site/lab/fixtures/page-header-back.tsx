import { Button } from "@senvenli/react/action";
import { PageHeader, PageHeaderBar, PageHeaderProvider } from "@senvenli/react/navigation";

/** A page header with a way back, in the shell's bar and on its own, for where the arrow stands beside the title. */

const LONG = "A very long page title that needs a second line because it names everything the page is about, from the first item to the last one";
const headers: Record<string, React.ReactNode> = {
  title: <PageHeader back={{ href: "#", label: "Back to Orders" }} title="Order ORD-1040" />,
  described: <PageHeader back={{ href: "#", label: "Back to Orders" }} title="Order ORD-1040" description="Ada Lovelace" />,
  long: <PageHeader back={{ href: "#", label: "Back to Orders" }} title={LONG} />,
  actions: <PageHeader back={{ href: "#", label: "Back to Orders" }} title="Order ORD-1040" primaryAction={{ id: "send", label: "Send", icon: "send", onPress: () => {} }} />,
};

export default function PageHeaderBackFixture({ name }: { name: string }) {
  const [place, kind = "title"] = name.split("-");
  if (place === "inline") return <div>{headers[kind]}<Button>Below</Button></div>;
  return (
    <PageHeaderProvider>
      <PageHeaderBar menuLabel="Open menu" onMenuPress={() => {}} />
      {headers[kind]}
    </PageHeaderProvider>
  );
}
