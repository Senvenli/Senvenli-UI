import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Input } from "../form/index";
import { Button } from "./index";

// Button variant="field": a neutral button that looks like the field beside it (its border, fill and hovered fill
// from the field variant in effect), subtle icon at rest, focus as a border colour, and the fields' size and radius.

afterEach(cleanup);

function withDefaults(ui: React.ReactElement, defaults?: React.ComponentProps<typeof DesignSystemProvider>["defaults"]) {
  return render(
    <DesignSystemProvider locale="en-GB" navigate={vi.fn()} defaults={defaults}>
      {ui}
    </DesignSystemProvider>,
  );
}

const classes = (element: Element) => (element.getAttribute("class") ?? "").split(/\s+/);

describe("Button variant=\"field\"", () => {
  it("outlined by default: the outlined field's border and fill", () => {
    withDefaults(<Button variant="field" iconOnly iconBefore="chevron-left" aria-label="Previous month" />);
    const button = screen.getByRole("button", { name: "Previous month" });
    expect(button.getAttribute("data-variant")).toBe("field");
    expect(button.getAttribute("data-field-variant")).toBe("outlined");
    expect(classes(button)).toEqual(
      expect.arrayContaining([
        "border",
        "border-(--field-border)",
        "bg-(--field-bg)",
        "[--field-border:var(--ds-border-bold)]",
        "[--field-bg:var(--ds-background-input)]",
      ]),
    );
  });

  it("follows the provider's fieldVariant: filled takes the filled field's border and fill", () => {
    withDefaults(<Button variant="field" iconOnly iconBefore="chevron-right" aria-label="Next month" />, { fieldVariant: "filled" });
    const button = screen.getByRole("button", { name: "Next month" });
    expect(button.getAttribute("data-field-variant")).toBe("filled");
    expect(classes(button)).toEqual(expect.arrayContaining(["[--field-border:var(--ds-border)]", "[--field-bg:var(--ds-background-neutral)]", "[--field-bg-hovered:var(--ds-background-neutral-hovered)]"]));
  });

  it("the same variables as a field in that look", () => {
    withDefaults(
      <>
        <Input label="Plate" variant="filled" />
        <Button variant="field" iconOnly iconBefore="chevron-right" aria-label="Next" />
      </>,
      { fieldVariant: "filled" },
    );
    const frame = document.querySelector("[data-slot='input-group']")!;
    expect(frame.getAttribute("data-variant")).toBe("filled");
    expect(classes(frame)).toEqual(expect.arrayContaining(["data-[variant=filled]:[--field-border:var(--ds-border)]", "data-[variant=filled]:[--field-bg:var(--ds-background-neutral)]"]));
  });

  it("icon subtle at rest and full on hover; focus is a border colour with a 1px line inside it (a field's 2px band), not the 2px inset ring; disabled keeps the border", () => {
    withDefaults(<Button variant="field" iconOnly iconBefore="chevron-left" aria-label="Previous month" isDisabled />);
    const list = classes(screen.getByRole("button", { name: "Previous month" }));
    expect(list).toEqual(
      expect.arrayContaining([
        "text-ds-text-subtle",
        "data-[hovered]:text-ds-text",
        "data-[focus-visible]:border-ds-border-focused",
        "data-[focus-visible]:inset-ring-1",
        "data-[focus-visible]:inset-ring-ds-border-focused",
      ]),
    );
    expect(list).not.toContain("data-[focus-visible]:inset-ring-2");
    expect(list.some((name) => name.startsWith("data-[disabled]:border"))).toBe(false);
  });

  it("takes the fields' size and radius defaults: square at every size", () => {
    withDefaults(<Button variant="field" iconOnly iconBefore="chevron-left" aria-label="Previous month" />, { size: "large", radius: "full" });
    const button = screen.getByRole("button", { name: "Previous month" });
    expect(button.getAttribute("data-size")).toBe("large");
    expect(classes(button)).toEqual(expect.arrayContaining(["h-ds-control-large", "w-ds-control-large", "rounded-ds-full"]));
  });

  it("stays neutral with tone=\"danger\"", () => {
    withDefaults(<Button variant="field" tone="danger">Reset</Button>);
    const list = classes(screen.getByRole("button", { name: "Reset" }));
    expect(list).toContain("bg-(--field-bg)");
    expect(list.some((name) => name.includes("danger"))).toBe(false);
  });

  it("the link form (href) draws the same", () => {
    withDefaults(<Button variant="field" href="/reports">Reports</Button>, { fieldVariant: "filled" });
    const link = screen.getByRole("link", { name: "Reports" });
    expect(link.getAttribute("data-field-variant")).toBe("filled");
    expect(classes(link)).toEqual(expect.arrayContaining(["bg-(--field-bg)", "[--field-bg:var(--ds-background-neutral)]"]));
  });
});
