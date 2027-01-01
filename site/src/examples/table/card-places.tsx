import { Table, type TableColumn } from "@senvenli/react/collection";
import { Badge } from "@senvenli/react/display";

type Order = { id: string; customer: string; email: string; total: string; isPaid: boolean; date: string; items: string; note?: string };
const ORDERS: Order[] = [
  { id: "o1", customer: "Alexandra Montgomery-Whitfield", email: "alexandra@example.com", total: "$1,240.00", isPaid: true, date: "March 18", items: "3 items" },
  { id: "o2", customer: "Sam Lee", email: "sam@example.com", total: "$86.50", isPaid: false, date: "March 17", items: "1 item", note: "The card was declined twice." },
];
const COLUMNS: TableColumn<Order>[] = [
  { key: "customer", header: "Customer", isRowHeader: true, description: (order) => order.email },
  { key: "total", header: "Total", align: "end", cardPlace: "end" },
  { key: "status", header: "Status", cardPlace: "status", render: (order) => <Badge tone={order.isPaid ? "success" : "warning"}>{order.isPaid ? "Paid" : "Open"}</Badge> },
  { key: "items", header: "Items", cardPlace: "meta" },
  { key: "date", header: "Date", cardPlace: "meta" },
  { key: "note", header: "Note", cardPlace: "text" },
];

export default function Example() {
  return (
    <div className="w-[48rem] max-w-full">
      <Table aria-label="Orders" columns={COLUMNS} rows={ORDERS} collapseBelow="md" />
    </div>
  );
}
