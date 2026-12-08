import { Button } from "@senvenli/react/action";
import { PageHeader } from "@senvenli/react/navigation";

export default function Example() {
  return (
    <PageHeader
      back={{ href: "#", label: "Back to Vehicles" }}
      title="Vehicle VH-204"
      description="Compact hatchback · added May 12"
      actions={
        <>
          <Button>Edit</Button>
          <Button variant="primary">Schedule service</Button>
        </>
      }
    />
  );
}
