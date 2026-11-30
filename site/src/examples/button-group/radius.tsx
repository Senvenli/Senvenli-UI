import { Button, ButtonGroup } from "@senvenli/react/action";

export default function Example() {
  return (
    <ButtonGroup aria-label="Range" radius="full">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
