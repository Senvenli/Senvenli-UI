import { Button } from "@senvenli/react/action";
import { Text } from "@senvenli/react/display";
import { Dialog, DialogTrigger } from "@senvenli/react/overlay";
import { useState } from "react";

// `radius` on the dialog; with none set it keeps its own xlarge corners.
export default function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button>Open a square dialog</Button>
      <Dialog title="Rename file" radius="small" primaryAction={{ label: "Rename", onPress: () => setIsOpen(false) }}>
        <Text>The corners follow `radius="small"`.</Text>
      </Dialog>
    </DialogTrigger>
  );
}
