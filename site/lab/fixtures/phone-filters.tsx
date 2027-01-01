import { DataTable, type DataTableColumn, type DataTableFilter } from "@senvenli/react/collection";

/** A record list with filters, for the phone's filter panel: `few` fit the screen, `many` do not. */
type Row = { id: string; code: string; state: string };
const ROWS: Row[] = Array.from({ length: 8 }, (_, i) => ({ id: `r${i}`, code: `Order ${1040 + i}`, state: i % 2 ? "open" : "done" }));
const COLUMNS: DataTableColumn<Row>[] = [{ key: "code", header: "Order", isRowHeader: true }, { key: "state", header: "State" }];
const options = [{ id: "open", label: "Open" }, { id: "done", label: "Done" }];
const filters = (count: number): DataTableFilter[] =>
  Array.from({ length: count }, (_, i) => ({ key: i ? `extra${i}` : "state", label: i ? `Filter ${i + 1}` : "State", selectionMode: "single", options }));

export default function PhoneFilters({ name }: { name: string }) {
  return <DataTable aria-label="Orders" columns={COLUMNS} rows={ROWS} filters={filters(name === "many" ? 16 : 4)} />;
}
