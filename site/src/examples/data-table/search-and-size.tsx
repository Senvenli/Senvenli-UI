import { DataTable, useDataTableUrl, type DataTableQuery, type DataTableResult } from "@senvenli/react/collection";

type Message = { id: string; recipient: string; subject: string; sent: string };

const RECIPIENTS = ["alex@example.com", "sam@example.org", "riley@example.net", "jordan@example.com", "casey@example.org"];
const SUBJECTS = ["Welcome aboard", "Your weekly summary", "Password changed", "Invoice ready", "New sign-in"];
const MESSAGES: Message[] = Array.from({ length: 140 }, (_, index) => ({
  id: `M-${1000 + index}`,
  recipient: RECIPIENTS[index % RECIPIENTS.length]!,
  subject: SUBJECTS[(index * 3) % SUBJECTS.length]!,
  sent: `2026-0${1 + (index % 9)}-${String(1 + (index % 28)).padStart(2, "0")}`,
}));

const PAGE_SIZES = [25, 50, 100];

// Stands in for a costly API: it only runs when Enter is pressed.
async function fetchMessages({ page, pageSize, search }: DataTableQuery): Promise<DataTableResult<Message>> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  const found = MESSAGES.filter((message) => message.recipient.includes(search.trim().toLowerCase()));
  return { rows: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
}

export default function Example() {
  // The page and its size stay in the URL; the typed address does not.
  const url = useDataTableUrl({ urlKey: "messages", pageSize: 25, pageSizeOptions: PAGE_SIZES, syncSearch: false });
  return (
    <DataTable
      {...url}
      aria-label="Sent messages"
      query={fetchMessages}
      pageSize={25}
      pageSizeOptions={PAGE_SIZES}
      searchTrigger="submit"
      columns={[
        { key: "recipient", header: "Recipient", isRowHeader: true },
        { key: "subject", header: "Subject" },
        { key: "sent", header: "Sent" },
      ]}
    />
  );
}
