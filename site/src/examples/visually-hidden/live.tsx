import * as React from "react";
import { Button } from "@senvenli/react/action";
import { Text, VisuallyHidden } from "@senvenli/react/display";

export default function Example() {
  const [count, setCount] = React.useState(3);
  const [message, setMessage] = React.useState("");
  const add = () => {
    setCount(count + 1);
    setMessage(`${count + 1} items in the list`);
  };
  return (
    <div className="flex items-center gap-4">
      <Button onPress={add}>Add item</Button>
      <Text isNumeric>{count}</Text>
      <VisuallyHidden live="polite">{message}</VisuallyHidden>
    </div>
  );
}
