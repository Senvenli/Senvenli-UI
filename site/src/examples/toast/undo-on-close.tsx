import { Button } from "@senvenli/react/action";
import { Text } from "@senvenli/react/display";
import { Stack } from "@senvenli/react/layout";
import { toast } from "@senvenli/react/overlay";
import { useState } from "react";

export default function Example() {
  const [status, setStatus] = useState("Vehicle VH-204 is listed.");
  return (
    <Stack space="space-150" align="center">
      <Button
        iconBefore="trash-2"
        onPress={() => {
          let undone = false;
          setStatus("Vehicle VH-204 is hidden; the delete waits for the toast.");
          toast({
            title: "Vehicle deleted",
            description: "VH-204 · Corolla",
            action: {
              label: "Undo",
              onPress: () => {
                undone = true;
                setStatus("Vehicle VH-204 is listed again.");
              },
            },
            // Runs once, when the toast leaves: the delete is committed only if Undo was not pressed.
            onClose: () => {
              if (!undone) setStatus("Vehicle VH-204 was deleted.");
            },
          });
        }}
      >
        Delete vehicle
      </Button>
      <Text elementType="p">{status}</Text>
    </Stack>
  );
}
