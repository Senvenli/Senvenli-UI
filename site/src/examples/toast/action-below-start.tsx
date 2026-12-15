import { Button } from "@senvenli/react/action";
import { toast } from "@senvenli/react/overlay";

// The action under the message, lined up with the text; `below-end` puts it at the other edge.
export default function Example() {
  return (
    <Button
      onPress={() =>
        toast.success("Rechnung an Lindqvist Gartenbau versendet", {
          description: "RE-2026-0418 · Zahlungserinnerung in 14 Tagen geplant",
          action: { label: "Rechnung anzeigen", onPress: () => {} },
          actionPlacement: "below-start",
        })
      }
    >
      Send invoice
    </Button>
  );
}
