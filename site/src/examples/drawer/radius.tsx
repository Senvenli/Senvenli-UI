import { Button } from "@senvenli/react/action";
import { Text } from "@senvenli/react/display";
import { DialogTrigger, Drawer } from "@senvenli/react/overlay";

// Only the edge that faces the page takes the radius; the edge against the screen stays square.
export default function Example() {
  return (
    <DialogTrigger>
      <Button>Open the drawer</Button>
      <Drawer title="Project details" radius="large">
        <Text>The inner corners are rounded.</Text>
      </Drawer>
    </DialogTrigger>
  );
}
