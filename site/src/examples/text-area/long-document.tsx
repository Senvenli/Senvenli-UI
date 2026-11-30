import { TextArea } from "@senvenli/react/form";

const TERMS = `1. Scope
These terms apply to every order placed through this site.

2. Payment
The full amount is charged when the order is confirmed.

3. Cancellation
Cancel within 14 days for a full refund.`;

export default function Example() {
  return (
    <div className="w-[36rem] max-w-full">
      {/* At least ten lines, then it grows with the text; the page scrolls, not a box inside it. */}
      <TextArea label="Terms of service" minRows={10} maxRows="none" defaultValue={TERMS} maxLength={50000} />
    </div>
  );
}
