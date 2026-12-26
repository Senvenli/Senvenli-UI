import { Button } from "@senvenli/react/action";
import { ImageCropper } from "@senvenli/react/form";
import { Dialog, DialogTrigger } from "@senvenli/react/overlay";
import { useState } from "react";

// A flat placeholder photo drawn in the file, so the example needs no network.
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(210 30% 62%)"/><circle cx="800" cy="600" r="320" fill="hsl(210 30% 46%)"/></svg>`,
)}`;

export default function Example() {
  const [isOpen, setOpen] = useState(false);
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <Button iconBefore="crop">Crop the photo</Button>
      <Dialog title="Crop the photo" size="medium" secondaryAction={null}>
        <ImageCropper src={PHOTO} label="Cover photo" onCrop={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </Dialog>
    </DialogTrigger>
  );
}
