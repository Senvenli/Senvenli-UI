import { DesignSystemProvider } from "@senvenli/react";
import { Button } from "@senvenli/react/action";
import { FieldGroup, Input } from "@senvenli/react/form";

// Right to left: the page (here a wrapper) sets dir="rtl". The first segment sits at the right, and the dividers and
// the action follow the reading way.
export default function Example() {
  return (
    <div dir="rtl" lang="ar" className="w-[40rem] max-w-full">
      <DesignSystemProvider locale="ar-EG">
        <FieldGroup aria-label="بحث">
          <Input label="المكان" placeholder="القاعة أو الجناح" />
          <Input label="الاسم" />
          <Button variant="primary">بحث</Button>
        </FieldGroup>
      </DesignSystemProvider>
    </div>
  );
}
