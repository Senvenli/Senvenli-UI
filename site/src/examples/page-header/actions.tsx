import { Text } from "@senvenli/react/display";
import { PageHeader, PageHeaderBar, PageHeaderProvider } from "@senvenli/react/navigation";
import { toast } from "@senvenli/react/overlay";

function InvoicePage() {
  return (
    <>
      <PageHeader
        back={{ href: "#", label: "Back to Invoices" }}
        title="Invoice INV-2038"
        description="Northwind Studio · due June 30"
        status={<Text size="body-small" tone="subtle">Saved</Text>}
        secondaryActions={[
          { id: "edit", label: "Edit", icon: "pencil", onPress: () => toast("Edit") },
          {
            id: "export", label: "Export", icon: "download",
            items: [{ id: "csv", label: "CSV" }, { id: "pdf", label: "PDF" }],
            onAction: (format) => toast(`Export as ${format}`),
          },
        ]}
        primaryAction={{ id: "send", label: "Send", icon: "send", onPress: () => toast("Sent") }}
      />
      <Text tone="subtle">On a phone, Edit and Export are behind the three dots and Send is an icon.</Text>
    </>
  );
}

export default function Example() {
  return (
    <PageHeaderProvider>
      <div className="flex h-56 flex-col overflow-hidden rounded-ds-large border border-ds-border">
        <PageHeaderBar menuLabel="Open menu" onMenuPress={() => toast("Menu opened")} />
        <div className="flex-1 overflow-y-auto p-ds-300">
          <InvoicePage />
        </div>
      </div>
    </PageHeaderProvider>
  );
}
