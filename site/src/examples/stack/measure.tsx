import { Button } from "@senvenli/react/action";
import { Heading, Text } from "@senvenli/react/display";
import { Form, Input } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

export default function Example() {
  return (
    // The outer stack centres; the inner one stops at the form measure (24rem) and fills up to it.
    <Stack align="center">
      <Stack maxWidth="small" space="space-300">
        <Stack space="space-075">
          <Heading level={2} size="heading-large">Sign in</Heading>
          <Text tone="subtle">Use your work email.</Text>
        </Stack>
        <Form onSubmit={(event) => event.preventDefault()}>
          <Input label="Email" name="email" type="email" autoComplete="email" isRequired />
          <Input type="password" label="Password" name="password" autoComplete="current-password" isRequired />
          <Button type="submit" variant="primary">Sign in</Button>
        </Form>
      </Stack>
    </Stack>
  );
}
