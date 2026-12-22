import { ActionGroup, Button } from "@senvenli/react/action";

export default function Example() {
  return (
    <div className="w-64">
      <ActionGroup>
        <Button variant="subtle">Discard changes</Button>
        <Button>Save as draft</Button>
        <Button variant="primary">Publish article</Button>
      </ActionGroup>
    </div>
  );
}
