import { Button, Link } from "@senvenli/react/action";
import { Heading, Text } from "@senvenli/react/display";
import { Form, Input } from "@senvenli/react/form";
import { Box, Stack } from "@senvenli/react/layout";

export default function Example() {
  return (
    // A real page is the whole screen: the outer stack takes `minHeight="viewport"` and there is no frame.
    <div className="flex h-[32rem] flex-col overflow-hidden rounded-ds-large border border-ds-border">
      <Stack grow background="surface-sunken">
        <Stack direction="horizontal" justify="between" padding="space-200">
          <Text weight="medium">Acme</Text>
          <Link href="#language" variant="subtle">English</Link>
        </Stack>
        {/* The middle takes the height left and centres the card both ways. */}
        <Stack grow align="center" justify="center" padding="space-200">
          <Box maxWidth="small" background="surface-raised" shadow="raised" radius="large" padding="space-400">
            <Stack space="space-300">
              <Heading level={2} size="heading-medium">Sign in</Heading>
              <Form onSubmit={(event) => event.preventDefault()}>
                <Input label="Email" name="email" type="email" autoComplete="email" isRequired />
                <Button type="submit" variant="primary">Continue</Button>
              </Form>
            </Stack>
          </Box>
        </Stack>
        <Stack direction="horizontal" justify="center" space="space-200" padding="space-200">
          <Link href="#privacy" variant="subtle">Privacy</Link>
          <Link href="#terms" variant="subtle">Terms</Link>
        </Stack>
      </Stack>
    </div>
  );
}
