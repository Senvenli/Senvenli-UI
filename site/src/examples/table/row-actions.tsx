import { Button } from "@senvenli/react/action";
import { Table, type TableColumn } from "@senvenli/react/collection";
import { Menu } from "@senvenli/react/overlay";

type Member = { id: string; name: string; role: string; team: string };
const MEMBERS: Member[] = [
  { id: "m1", name: "Robin Park", role: "Editor", team: "Design" },
  { id: "m2", name: "Sky Moreno", role: "Viewer", team: "Support" },
  { id: "m3", name: "Quinn Adler", role: "Owner", team: "Platform" },
];
const COLUMNS: TableColumn<Member>[] = [
  { key: "name", header: "Member", isRowHeader: true },
  { key: "role", header: "Role" },
  { key: "team", header: "Team" },
  {
    key: "actions",
    // Read by screen readers only; on phones the menu moves to the card's top end, beside the name.
    header: "Actions",
    isActions: true,
    render: (member) => (
      <Menu
        aria-label={`Actions for ${member.name}`}
        placement="bottom end"
        items={[
          { id: "edit", label: "Edit" },
          { id: "remove", label: "Remove" },
        ]}
        trigger={<Button size="small" variant="subtle" iconOnly iconBefore="ellipsis" aria-label={`Actions for ${member.name}`} />}
      />
    ),
  },
];

export default function Example() {
  return (
    <div className="w-[40rem] max-w-full">
      <Table aria-label="Members" columns={COLUMNS} rows={MEMBERS} collapseBelow="md" />
    </div>
  );
}
