import { useRef, useState } from "react";
import { Button } from "@senvenli/react/action";
import {
  DataTable,
  parseDateRangeFilter,
  type DataTableFilter,
  type DataTableHandle,
  type DataTableQuery,
  type DataTableResult,
} from "@senvenli/react/collection";
import { Select } from "@senvenli/react/selection";

type Activity = { id: string; action: string; member: string; at: string };

const ACTIONS = ["Signed in", "Changed a plan", "Invited a member", "Exported a report", "Updated a webhook"];
const MEMBERS = ["Robin Vale", "Kit Marlow", "Sasha Quill"];

/** Local wall-clock text, as the filter holds it: `2031-03-01T09:30`. */
const local = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
const hoursAgo = (hours: number) => local(new Date(Date.now() - hours * 3_600_000));

// Made-up events, one every 7 hours back from now.
const EVENTS: Activity[] = Array.from({ length: 120 }, (_, index) => ({
  id: `A-${900 - index}`,
  action: ACTIONS[index % ACTIONS.length]!,
  member: MEMBERS[index % MEMBERS.length]!,
  at: hoursAgo(index * 7),
}));

// Read when picked, so "Last 24 hours" is always the last 24 hours.
const FILTERS: DataTableFilter[] = [
  {
    type: "dateRange",
    key: "at",
    label: "Date",
    granularity: "hour",
    presets: [
      { id: "24h", label: "Last 24 hours", range: () => ({ start: hoursAgo(24) }) },
      { id: "7d", label: "Last 7 days", range: () => ({ start: hoursAgo(24 * 7) }) },
      { id: "30d", label: "Last 30 days", range: () => ({ start: hoursAgo(24 * 30) }) },
    ],
  },
];

const MEMBER_ITEMS = [{ id: "all", label: "All members" }, ...MEMBERS.map((name) => ({ id: name, label: name }))];

// Stands in for your API: the range arrives in the view as one `start~end` value.
async function fetchActivity(view: DataTableQuery, member: string): Promise<DataTableResult<Activity>> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const { start, end } = parseDateRangeFilter(view.filters.at);
  const found = EVENTS.filter(
    (event) => (member === "all" || event.member === member) && (!start || event.at >= start) && (!end || event.at <= end),
  );
  return { rows: found.slice((view.page - 1) * view.pageSize, view.page * view.pageSize), total: found.length };
}

export default function Example() {
  const table = useRef<DataTableHandle>(null);
  // App state the query reads: `queryKey` refetches from page 1 when it changes, the rows dimmed meanwhile.
  const [member, setMember] = useState("all");
  return (
    <DataTable
      ref={table}
      aria-label="Activity"
      query={(view) => fetchActivity(view, member)}
      queryKey={member}
      filters={FILTERS}
      showSearch={false}
      pageSize={8}
      toolbarStart={
        <Select aria-label="Member" size="small" items={MEMBER_ITEMS} selectedKey={member} onSelectionChange={(next) => setMember(String(next))} />
      }
      toolbarEnd={
        // A change the table did not make: reload() refetches the same page and keeps the rows on screen.
        <Button size="small" variant="subtle" iconBefore="rotate-cw" onPress={() => table.current?.reload()}>
          Refresh
        </Button>
      }
      columns={[
        { key: "id", header: "Event", isRowHeader: true },
        { key: "action", header: "Action" },
        { key: "member", header: "Member" },
        { key: "at", header: "At", render: (row) => row.at.replace("T", " ") },
      ]}
    />
  );
}
