import { useState } from "react";
import { Button } from "@senvenli/react/action";
import { DataTable, type DataTableFilter } from "@senvenli/react/collection";
import { EmptyState } from "@senvenli/react/feedback";
import { Switch } from "@senvenli/react/selection";

type Ticket = { id: string; subject: string; status: "open" | "waiting" | "closed"; archived: boolean };

const SUBJECTS = ["Login link expired", "Invoice total looks wrong", "Export stuck at 90%", "Add a second admin", "Dark mode contrast"];
const STATUSES = ["open", "waiting", "closed"] as const;
const TICKETS: Ticket[] = Array.from({ length: 18 }, (_, index) => ({
  id: `T-${300 + index}`,
  subject: SUBJECTS[index % SUBJECTS.length]!,
  status: STATUSES[index % STATUSES.length]!,
  archived: index % 4 === 0,
}));

// One status at a time, as an API that takes `?status=` once: `selectionMode: "single"` adds "All".
const FILTERS: DataTableFilter[] = [
  {
    key: "status",
    label: "Status",
    selectionMode: "single",
    options: [
      { id: "open", label: "Open" },
      { id: "waiting", label: "Waiting" },
      { id: "closed", label: "Closed" },
    ],
  },
];

export default function Example() {
  // App state beside the list: the Switch lives in the toolbar row but is not part of the table's view.
  const [archived, setArchived] = useState(false);
  return (
    <DataTable
      aria-label="Tickets"
      rows={TICKETS.filter((ticket) => ticket.archived === archived)}
      filters={FILTERS}
      searchLabel="Search tickets"
      searchPlaceholder="Subject or number"
      collapseBelow="md"
      // The list's own words when a search or filter leaves nothing; clearFilters keeps the way back.
      noResultsState={({ clearFilters }) => (
        <EmptyState
          size="small"
          icon="inbox"
          title="No tickets here"
          description="Nothing matches this status and search."
          primaryAction={
            <Button size="small" onPress={clearFilters}>
              Show all tickets
            </Button>
          }
        />
      )}
      toolbarStart={
        <Switch size="small" isSelected={archived} onChange={setArchived}>
          Archived
        </Switch>
      }
      toolbarEnd={
        <Button size="small" variant="subtle" iconBefore="download">
          Export
        </Button>
      }
      columns={[
        { key: "id", header: "Ticket", isRowHeader: true },
        { key: "subject", header: "Subject" },
        { key: "status", header: "Status" },
      ]}
    />
  );
}
