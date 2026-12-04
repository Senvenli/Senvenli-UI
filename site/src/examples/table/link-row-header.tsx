import { Link } from "@senvenli/react/action";
import { Table, type TableColumn } from "@senvenli/react/collection";

type Site = { id: string; name: string; region: string; units: number };
const SITES: Site[] = [
  { id: "s-101", name: "North depot", region: "East", units: 24 },
  { id: "s-102", name: "River yard", region: "West", units: 11 },
  { id: "s-103", name: "Hill station", region: "South", units: 37 },
];
const COLUMNS: TableColumn<Site>[] = [
  {
    key: "name",
    header: "Site",
    isRowHeader: true,
    // The cell is a link; textValue names the row (and its card on small screens) with the plain text.
    render: (site) => <Link href={`#${site.id}`}>{site.name}</Link>,
    textValue: (site) => site.name,
  },
  { key: "region", header: "Region" },
  { key: "units", header: "Units", align: "end" },
];

export default function Example() {
  return (
    <div className="w-[40rem] max-w-full">
      <Table aria-label="Sites" columns={COLUMNS} rows={SITES} collapseBelow="md" />
    </div>
  );
}
