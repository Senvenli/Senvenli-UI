import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { DropZone } from "../form/files";
import { Table } from "../collection/table";
import { Checkbox } from "./checkbox";
import { Radio, RadioGroup } from "./radio";
import { Switch } from "./switch";

/**
 * Each of these is the positioned ancestor of its visually hidden input. What goes wrong without it needs a layout to
 * see, so site/lab/hidden-inputs.spec.ts checks that in a browser; this names the control in the normal test run.
 */
it("positions every control that holds a visually hidden input", () => {
  render(
    <>
      <Checkbox>Newsletter</Checkbox>
      <Switch>Dark mode</Switch>
      <RadioGroup label="Plan"><Radio value="basic">Basic</Radio></RadioGroup>
      <RadioGroup label="Delivery" variant="card"><Radio value="post">Post</Radio></RadioGroup>
      <DropZone label="Drop invoices" onSelect={() => {}} />
      <Table aria-label="Teams" selectionMode="multiple" columns={[{ key: "name", header: "Name", isRowHeader: true }]} rows={[{ id: "1", name: "North" }]} />
    </>,
  );
  const slots = ["checkbox", "switch", "radio", "drop-zone", "selection-checkbox"];
  for (const slot of slots) {
    const found = document.querySelectorAll(`[data-slot='${slot}']`);
    expect(found.length, slot).toBeGreaterThan(0);
    found.forEach((element) => expect(element.classList, slot).toContain("relative"));
  }
  expect(screen.getAllByRole("radio")).toHaveLength(2);
});
