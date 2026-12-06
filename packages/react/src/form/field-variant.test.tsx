import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { ColorField } from "../color";
import { DateField, DatePicker, TimeField } from "../date";
import { Autocomplete, ComboBox, Select } from "../selection";
import { Input, InputGroup, InputGroupInput, OtpField, TextArea } from "./index";

afterEach(cleanup);

const OPTIONS = [{ id: "n", label: "North" }, { id: "s", label: "South" }];
const FRAMES =
  "[data-slot='input-group'], [data-slot='select-trigger'], [data-slot='combobox-field'], [data-slot='autocomplete-field'], [data-slot='multi-select-field'], [data-slot='otp-field-box']";

function everyField(extra: { variant?: "outlined" | "filled" } = {}) {
  return (
    <>
      <Input label="Name" {...extra} />
      <Input type="number" label="Count" {...extra} />
      <Input type="password" label="Secret" {...extra} />
      <Input type="search" label="Find" {...extra} />
      <TextArea label="Notes" {...extra} />
      <Select label="Region" items={OPTIONS} {...extra} />
      <Select label="Regions" selectionMode="multiple" items={OPTIONS} {...extra} />
      <ComboBox label="City" items={OPTIONS} {...extra} />
      <Autocomplete label="Street" value="" onChange={() => {}} getSuggestions={async () => []} {...extra} />
      <DateField label="Start" {...extra} />
      <TimeField label="At" {...extra} />
      <DatePicker label="Due" {...extra} />
      <DatePicker label="Period" selectionMode="range" {...extra} />
      <ColorField label="Colour" {...extra} />
      <OtpField label="Code" length={2} {...extra} />
    </>
  );
}
const inProvider = (ui: React.ReactElement, fieldVariant?: "outlined" | "filled") =>
  render(
    <DesignSystemProvider locale="en-US" navigate={vi.fn()} defaults={fieldVariant ? { fieldVariant } : undefined}>
      {ui}
    </DesignSystemProvider>,
  );
const variants = () => [...document.querySelectorAll<HTMLElement>(FRAMES)].map((frame) => frame.dataset.variant);

describe("field variant", () => {
  it("outlined by default on every field frame", () => {
    inProvider(everyField());
    const found = variants();
    expect(found.length).toBeGreaterThanOrEqual(16);
    expect(new Set(found)).toEqual(new Set(["outlined"]));
  });

  it("the provider's fieldVariant fills every field; a field's own variant wins", () => {
    inProvider(
      <>
        {everyField()}
        <Input label="Kept" variant="outlined" />
      </>,
      "filled",
    );
    const found = variants();
    expect(found.slice(0, -1).every((variant) => variant === "filled")).toBe(true);
    expect(found.at(-1)).toBe("outlined");
  });

  it("each field's own variant reaches its frame", () => {
    inProvider(everyField({ variant: "filled" }));
    expect(new Set(variants())).toEqual(new Set(["filled"]));
  });

  it("the frame draws the variant with custom properties, so focus, invalid and disabled still override it", () => {
    inProvider(<Input label="Name" variant="filled" />);
    const frame = document.querySelector<HTMLElement>("[data-slot='input-group']")!;
    const classes = frame.className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["border-(--field-border)", "bg-(--field-bg)", "data-[variant=filled]:[--field-bg:var(--ds-background-neutral)]"]));
    expect(classes).toEqual(expect.arrayContaining(["data-[focus-within]:border-ds-border-focused", "data-[invalid]:border-ds-border-danger"]));
    // Subtlest text is under 4.5:1 on the dark neutral fill: filled placeholders take the subtle step.
    expect(classes).toContain("data-[variant=filled]:[--field-placeholder:var(--ds-text-subtle)]");
    expect(screen.getByRole("textbox", { name: "Name" }).className).toContain("placeholder:text-(--field-placeholder,var(--ds-text-subtlest))");
  });

  it("a bare InputGroup takes variant too, and no field puts a variant attribute on the DOM", () => {
    inProvider(
      <InputGroup variant="filled">
        <InputGroupInput aria-label="Raw" />
      </InputGroup>,
    );
    expect(document.querySelector<HTMLElement>("[data-slot='input-group']")!.dataset.variant).toBe("filled");
    cleanup();
    inProvider(everyField({ variant: "filled" }));
    expect(document.querySelector("[variant]")).toBeNull();
  });

  it("Input's text style moved to textStyle: code still draws in the code face", () => {
    inProvider(<Input label="Reference" textStyle="code" defaultValue="INV-2041" />);
    expect(screen.getByRole("textbox", { name: "Reference" }).className).toContain("font-ds-mono");
  });
});
