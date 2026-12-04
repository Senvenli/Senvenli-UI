import { DropZone } from "@senvenli/react/form";

export default function Example() {
  return <DropZone label="Drag your files here" typesLabel="PDF, JPG, PNG" maxSize={10_000_000} radius="small" />;
}
