import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DateField, DatePicker } from "../date";
import { ComboBox, ListBox, Select } from "../selection";
import { Input } from "./index";

afterEach(cleanup);

describe("one label for every field", () => {
  it("14px, medium, full text colour on text, number, select, combobox, list and date fields", () => {
    render(
      <DesignSystemProvider locale="en-US" navigate={vi.fn()}>
        <Input label="Name" />
        <Input type="number" label="Count" />
        <Select label="Region" items={[{ id: "n", label: "North" }]} />
        <ComboBox label="City" items={[{ id: "o", label: "Oslo" }]} />
        <ListBox label="Colour" items={[{ id: "r", label: "Red" }]} />
        <DateField label="Start" />
        <DatePicker label="Due" />
      </DesignSystemProvider>,
    );
    const labels = ["Name", "Count", "Region", "City", "Colour", "Start", "Due"].map(
      (text) => [...document.querySelectorAll("label, span")].find((node) => node.childNodes[0]?.textContent === text && node.className.includes("font-medium"))!,
    );
    for (const label of labels) {
      const classes = label.className.split(" ");
      expect(classes).toEqual(expect.arrayContaining(["text-body", "font-medium", "text-ds-text"]));
      expect(classes).not.toContain("text-body-small");
      expect(classes).not.toContain("text-ds-text-subtle");
    }
  });
});
