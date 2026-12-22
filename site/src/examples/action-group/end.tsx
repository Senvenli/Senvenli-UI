import { ActionGroup, Button } from "@senvenli/react/action";

export default function Example() {
  return (
    <div className="w-full">
      <ActionGroup>
        <Button variant="subtle">Discard changes</Button>
        <Button>Save as draft</Button>
        <Button variant="primary">Publish article</Button>
      </ActionGroup>
    </div>
  );
}
