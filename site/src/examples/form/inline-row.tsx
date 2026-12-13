import { Button, ButtonGroup } from "@senvenli/react/action";
import { Field, FormRow, Input } from "@senvenli/react/form";
import { Menu } from "@senvenli/react/overlay";
import { Select } from "@senvenli/react/selection";
import { DatePicker } from "@senvenli/react/date";
import * as React from "react";

const EDITORS = [
  { id: "anyone", label: "Anyone" },
  { id: "noor", label: "Noor Haddad" },
  { id: "tomas", label: "Tomás Varga" },
];

// A filter bar: every control has a label above it, the actions sit on the control line, and a hint under one field moves nothing else.
export default function Example() {
  const [editor, setEditor] = React.useState("anyone");
  return (
    <FormRow layout="inline" size="small" aria-label="Filter changes">
      <Input label="Search" placeholder="Title or reference" />
      <Select
        label="Status"
        defaultSelectedKey="open"
        items={[
          { id: "open", label: "Open" },
          { id: "closed", label: "Closed" },
        ]}
      />
      <DatePicker label="Changed after" description="In your time zone." />
      <Field label="Changed by">
        <Menu
          trigger={<Button variant="field" iconAfter="chevron-down">{EDITORS.find((option) => option.id === editor)?.label}</Button>}
          items={EDITORS}
          selectionMode="single"
          selectedKeys={[editor]}
          onAction={(id) => setEditor(String(id))}
          placement="bottom start"
        />
      </Field>
      <ButtonGroup aria-label="Filter actions">
        <Button variant="subtle">Clear</Button>
        <Button variant="primary">Apply</Button>
      </ButtonGroup>
    </FormRow>
  );
}
