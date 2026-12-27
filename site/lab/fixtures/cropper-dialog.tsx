import { ImageCropper } from "@senvenli/react/form";
import { Dialog } from "@senvenli/react/overlay";

const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(210 30% 62%)"/></svg>')}`;

/** A cropper in a dialog without actions of its own, open from the start. */
export default function CropperDialog() {
  return (
    <Dialog title="Photo" defaultOpen size="large" secondaryAction={null}>
      <ImageCropper src={PHOTO} label="Photo" onCrop={() => {}} onCancel={() => {}} />
    </Dialog>
  );
}
