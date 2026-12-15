import { Button } from "@senvenli/react/action";
import { toast } from "@senvenli/react/overlay";

// A long message or a long action label: the text keeps the full width and the action sits under it.
export default function Example() {
  return (
    <Button
      onPress={() =>
        toast.success("Rechnung an Lindqvist Gartenbau versendet", {
          description: "RE-2026-0418 · Zahlungserinnerung in 14 Tagen geplant",
          action: { label: "Rechnung anzeigen", onPress: () => {} },
          actionPlacement: "below-end",
        })
      }
    >
      Send invoice
    </Button>
  );
}
