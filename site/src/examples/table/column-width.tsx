import { Table } from "@senvenli/react/collection";

const TICKETS = [
  { id: "TK-310", subject: "Invoice totals differ between the summary page and the exported spreadsheet", owner: "Ada Lovelace", email: "ada.lovelace@example.com", team: "Billing and accounts receivable" },
  { id: "TK-311", subject: "Password reset link expires before it arrives", owner: "Grace Hopper", email: "grace.hopper@example.com", team: "Identity" },
  { id: "TK-312", subject: "Export to CSV", owner: "Alan Turing", email: "alan.turing.with.a.very.long.address@example.com", team: "Data platform and reporting tools" },
];

export default function Example() {
  return (
    <Table
      aria-label="Tickets"
      rows={TICKETS}
      columns={[
        { key: "id", header: "Ticket", isRowHeader: true },
        { key: "subject", header: "Subject", width: "16rem", description: (ticket) => ticket.team },
        { key: "owner", header: "Owner", width: "20%", description: (ticket) => <bdi>{ticket.email}</bdi> },
        { key: "team", header: "Team", width: "10rem" },
      ]}
    />
  );
}
