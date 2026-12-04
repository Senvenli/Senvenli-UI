import { Table } from "@senvenli/react/collection";

const ROWS = [
  { id: "INV-201", client: "Acme", amount: "$1,200" },
  { id: "INV-202", client: "Globex", amount: "$860" },
  { id: "INV-203", client: "Initech", amount: "$2,430" },
];

// `radius` on the frame; with none set it keeps its large corners.
export default function Example() {
  return (
    <Table
      aria-label="Invoices"
      radius="none"
      rows={ROWS}
      columns={[
        { key: "id", header: "Invoice", isRowHeader: true },
        { key: "client", header: "Client" },
        { key: "amount", header: "Amount", align: "end" },
      ]}
    />
  );
}
