import { useState } from "react";
import { Button } from "@senvenli/react/action";
import { Card, CardBody, Heading, Text } from "@senvenli/react/display";
import { Form, Input } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

// Two steps of one card: `minHeight` keeps the card one height, so the page does not jump between them.
export default function Example() {
  const [step, setStep] = useState<"sign-in" | "forgot">("sign-in");
  return (
    // A docs frame wider than the card, so `maxWidth="small"` (24rem) shows; on a page the card's parent is full width.
    <div className="flex w-[32rem] max-w-full justify-center">
      <Card maxWidth="small" minHeight="medium">
        <CardBody>
          {step === "sign-in" ? (
            <Stack space="space-300">
              <Heading level={2} size="heading-medium">Sign in</Heading>
              <Form onSubmit={(event) => event.preventDefault()}>
                <Input label="Email" name="email" type="email" autoComplete="email" isRequired />
                <Input type="password" label="Password" name="password" autoComplete="current-password" isRequired />
                <Button type="submit" variant="primary">Sign in</Button>
              </Form>
              <Button variant="subtle" onPress={() => setStep("forgot")}>Forgot your password?</Button>
            </Stack>
          ) : (
            <Stack space="space-300">
              <Heading level={2} size="heading-medium">Reset your password</Heading>
              <Text tone="subtle">We will email you a link.</Text>
              <Form onSubmit={(event) => event.preventDefault()}>
                <Input label="Email" name="email" type="email" autoComplete="email" isRequired />
                <Button type="submit" variant="primary">Send link</Button>
              </Form>
              <Button variant="subtle" onPress={() => setStep("sign-in")}>Back to sign in</Button>
            </Stack>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
