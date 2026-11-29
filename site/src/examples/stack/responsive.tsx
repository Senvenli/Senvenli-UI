import { Button } from "@senvenli/react/action";
import { Heading } from "@senvenli/react/display";
import { Form, Input } from "@senvenli/react/form";
import { Box, Stack } from "@senvenli/react/layout";

export default function Example() {
  return (
    // A docs frame; on a page the outer stack takes `minHeight="viewport"`.
    <div className="flex h-[28rem] w-[48rem] max-w-full flex-col overflow-hidden rounded-ds-large border border-ds-border">
      {/* Top-aligned on phones, centred from 768px; the card is narrow on phones and wider from 768px. */}
      <Stack grow align="center" justify={{ base: "start", md: "center" }} padding="space-200" background="surface-sunken">
        <Box maxWidth={{ base: "small", md: "medium" }} background="surface-raised" shadow="raised" radius="large" padding="space-400">
          <Stack space="space-300">
            <Heading level={2} size="heading-medium">Sign in</Heading>
            <Form onSubmit={(event) => event.preventDefault()}>
              <Input label="Email" name="email" type="email" autoComplete="email" size="large" isRequired />
              <Button type="submit" variant="primary" size="large">Continue</Button>
            </Form>
          </Stack>
        </Box>
      </Stack>
    </div>
  );
}
