import { useState } from "react";
import { Button } from "@senvenli/react/action";
import { EmptyState } from "@senvenli/react/feedback";
import { Form, Input } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

// The outcome replaces the form, so focus moves to its heading (`autoFocusTitle` with `headingLevel`); without that,
// focus would be lost with the button that was pressed.
export default function Example() {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <EmptyState
        icon="mail-check"
        headingLevel={2}
        autoFocusTitle
        title="Check your email"
        description="If an account exists for that email, we sent a link to reset the password."
        secondaryAction={<Button variant="subtle" onPress={() => setSent(false)}>Back</Button>}
      />
    );
  }
  return (
    <Stack align="center">
      <Stack maxWidth="small">
        <Form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
          <Input label="Email" name="email" type="email" autoComplete="email" isRequired />
          <Button type="submit" variant="primary">Send reset link</Button>
        </Form>
      </Stack>
    </Stack>
  );
}
