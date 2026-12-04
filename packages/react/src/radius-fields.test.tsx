import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Button, ButtonGroup, Fab } from "./action/index";
import { ColorField, ColorSwatch, ColorSwatchPicker } from "./color/index";
import { DateField, DatePicker, TimeField } from "./date/index";
import { DropZone, InputGroup, InputGroupInput, OtpField } from "./form/index";
import { DesignSystemProvider } from "./provider";
import { TagGroup } from "./selection/index";

afterEach(cleanup);

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const frame = () => document.querySelector<HTMLElement>('[data-slot="input-group"]')!;

describe("radius on field frames (group A)", () => {
  it("date, time and picker frames take their own radius, and the provider's otherwise", () => {
    render(<DesignSystemProvider><DateField label="Birth date" radius="full" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-ds-full");
    expect(frame().className).toContain("[--ds-field-radius:9999px]");
    cleanup();
    render(<DesignSystemProvider><TimeField label="Start" radius="none" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-none");
    cleanup();
    render(<DesignSystemProvider><DatePicker label="Day" radius="large" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-ds-large");
    cleanup();
    render(<DesignSystemProvider><DatePicker selectionMode="range" label="Stay" radius="small" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-ds-small");
    cleanup();
    render(<DesignSystemProvider defaults={{ radius: "full" }}><DateField label="Birth date" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-ds-full");
  });

  it("InputGroup and ColorField frames take radius", () => {
    render(
      <DesignSystemProvider>
        <InputGroup radius="large"><InputGroupInput aria-label="Amount" /></InputGroup>
      </DesignSystemProvider>,
    );
    expect(frame().className).toContain("rounded-ds-large");
    cleanup();
    render(<DesignSystemProvider><ColorField label="Brand" radius="none" /></DesignSystemProvider>);
    expect(frame().className).toContain("rounded-none");
  });

  it("OtpField boxes, the DropZone and color swatches take radius", () => {
    render(
      <DesignSystemProvider>
        <OtpField label="Code" length={4} radius="full" />
        <DropZone label="Drop files" radius="small" />
        <ColorSwatch color="#1E63D0" name="Ocean" radius="full" />
        <ColorSwatchPicker label="Presets" items={[{ value: "#1E63D0", name: "Ocean" }]} radius="none" />
      </DesignSystemProvider>,
    );
    for (const box of document.querySelectorAll('[data-slot="otp-field-box"]')) expect(box.className).toContain("rounded-ds-full");
    expect(slot("drop-zone").className).toContain("rounded-ds-small");
    expect(slot("color-swatch").className).toContain("rounded-ds-full");
    expect(slot("color-swatch-picker-item").className).toContain("rounded-none");
    expect(document.querySelectorAll('[data-slot="color-swatch"]')[1]!.className).toContain("rounded-none");
  });

  it("TagGroup sets the tags' corners and a matching remove button", () => {
    render(
      <DesignSystemProvider>
        <TagGroup label="Filters" items={[{ id: "a", label: "Open" }]} onRemove={() => {}} radius="full" />
      </DesignSystemProvider>,
    );
    const list = slot("tag-list").className;
    expect(list).toContain("[&_[data-slot=tag]]:rounded-ds-full");
    expect(list).toContain("[&_[data-slot=tag-remove]]:rounded-ds-full");
  });

  it("ButtonGroup hands its radius to its buttons; the inner corners stay square", () => {
    render(
      <DesignSystemProvider>
        <ButtonGroup aria-label="View" radius="full">
          <Button>Day</Button>
          <Button>Week</Button>
        </ButtonGroup>
      </DesignSystemProvider>,
    );
    const group = slot("button-group");
    for (const button of group.querySelectorAll("button")) expect(button.className).toContain("rounded-ds-full");
    expect(group.className).toContain("[&>*:not(:first-child)]:rounded-s-none");
  });

  it("Fab is round unless its own radius says otherwise; a provider default does not reshape it", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "none" }}>
        <Fab iconBefore="plus" placement="inline">New order</Fab>
      </DesignSystemProvider>,
    );
    expect(slot("fab").className).toContain("rounded-ds-full");
    expect(slot("fab").className).not.toContain("rounded-none");
    cleanup();
    render(<DesignSystemProvider><Fab iconBefore="plus" placement="inline" radius="large">New order</Fab></DesignSystemProvider>);
    expect(slot("fab").className).toContain("rounded-ds-large");
  });
});
