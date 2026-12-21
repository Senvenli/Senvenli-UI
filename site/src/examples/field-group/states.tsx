import { FieldGroup, Input } from "@senvenli/react/form";

export default function Example() {
  return (
    <div className="flex w-[40rem] max-w-full flex-col gap-ds-300">
      <FieldGroup aria-label="Quillet size">
        <Input label="Name" defaultValue="Bramblet" />
        <Input type="number" label="Width" defaultValue={0} isInvalid errorMessage="Give a width above 0." />
        <Input type="number" label="Depth" defaultValue={12} />
      </FieldGroup>
      <FieldGroup aria-label="Quillet size, locked" isDisabled>
        <Input label="Name" defaultValue="Bramblet" />
        <Input type="number" label="Width" defaultValue={8} />
        <Input type="number" label="Depth" defaultValue={12} />
      </FieldGroup>
    </div>
  );
}
