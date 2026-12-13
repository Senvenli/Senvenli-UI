import { Button } from "@senvenli/react/action";
import { DataTable, type DataTableFilter } from "@senvenli/react/collection";

type Shipment = { id: string; carrier: string; status: "packed" | "in-transit" | "delivered"; region: string };

const CARRIERS = ["Northwind Freight", "Bluebird Post", "Harbor Lines"];
const STATUSES = ["packed", "in-transit", "delivered"] as const;
const REGIONS = ["North", "South", "East", "West"];
const SHIPMENTS: Shipment[] = Array.from({ length: 14 }, (_, index) => ({
  id: `SH-${510 + index}`,
  carrier: CARRIERS[index % CARRIERS.length]!,
  status: STATUSES[index % STATUSES.length]!,
  region: REGIONS[index % REGIONS.length]!,
}));
const STATUS_LABEL = { packed: "Packed", "in-transit": "In transit", delivered: "Delivered" } as const;

const FILTERS: DataTableFilter[] = [
  { key: "status", label: "Status", selectionMode: "single", options: STATUSES.map((id) => ({ id, label: STATUS_LABEL[id] })) },
  { key: "region", label: "Region", options: REGIONS.map((id) => ({ id, label: id })) },
];

// Labels above: the search box and each filter carry a visible label, a filter button shows only its value, and
// Export and Columns sit level with the controls.
export default function Example() {
  return (
    <DataTable
      aria-label="Shipments"
      labels="above"
      rows={SHIPMENTS}
      filters={FILTERS}
      searchLabel="Search"
      searchPlaceholder="Shipment or carrier"
      toolbarEnd={
        <Button size="small" variant="subtle" iconBefore="download">
          Export
        </Button>
      }
      columns={[
        { key: "id", header: "Shipment", isRowHeader: true },
        { key: "carrier", header: "Carrier", isHideable: true },
        { key: "status", header: "Status", render: (row) => STATUS_LABEL[row.status] },
        { key: "region", header: "Region", isHideable: true },
      ]}
      pageSize={5}
    />
  );
}
