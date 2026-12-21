import type * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../action/button";
import { DesignSystemProvider } from "../provider";
import { Select } from "../selection/select";
import { FieldGroup } from "./field-group";
import { Input } from "./input";

afterEach(cleanup);

// jsdom has no CSS.escape; React Aria uses it to find the focused option of an open list (as field-error-row.test.tsx).
if (typeof globalThis.CSS === "undefined" || typeof globalThis.CSS.escape !== "function") {
  Object.assign(globalThis, { CSS: { ...(globalThis.CSS ?? {}), escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`) } });
}

const SIZES = [
  { id: "small", label: "Small" },
  { id: "large", label: "Large" },
];

function inProvider(ui: React.ReactElement, dir?: "rtl") {
  return render(
    <div dir={dir}>
      <DesignSystemProvider locale={dir ? "ar" : "en"} navigate={vi.fn()}>{ui}</DesignSystemProvider>
    </div>,
  );
}

/** Everything a Tab press can land on, in document order. */
function tabStops(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("input, button, select, textarea, [tabindex]")].filter(
    (el) => !el.hasAttribute("disabled") && el.tabIndex >= 0 && (el as HTMLInputElement).type !== "hidden" && !el.closest("[aria-hidden=true]"),
  );
}

const segments = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[data-slot=field-group-segment]")];

function Search(props: Partial<React.ComponentProps<typeof FieldGroup>> & { where?: string; who?: string }) {
  const { where, who, ...group } = props;
  return (
    <FieldGroup aria-label="Find a plinth" {...group}>
      <Input label="Where" defaultValue="North wing" errorMessage={where} isInvalid={where != null} />
      <Input label="Who" errorMessage={who} isInvalid={who != null} />
      <Select label="Size" items={SIZES} defaultSelectedKey="small" />
      <Button>Search</Button>
    </FieldGroup>
  );
}

describe("FieldGroup", () => {
  it("is one named group whose fields keep their own labels", () => {
    inProvider(<Search />);
    const group = screen.getByRole("group", { name: "Find a plinth" });
    expect((within(group).getByRole("textbox", { name: "Where" }) as HTMLInputElement).value).toBe("North wing");
    expect(within(group).getByRole("textbox", { name: "Who" })).toBeTruthy();
    expect(within(group).getByRole("button", { name: /Size/ })).toBeTruthy();
    expect(within(group).getByRole("button", { name: "Search" })).toBeTruthy();
  });

  it("joins the segments into one frame: each field's own frame is drawn embedded", () => {
    const { container } = inProvider(<Search />);
    const group = container.querySelector<HTMLElement>("[data-slot=field-group]")!;
    expect(group.className).toContain("border-(--field-border)");
    expect(segments(container)).toHaveLength(3);
    // Every field still has its frame (its states and data attributes), and the segment strips the frame's own look.
    for (const segment of segments(container)) expect(segment.querySelector(".ds-field-frame")).toBeTruthy();
    expect(segments(container)[0]!.className).toContain("[&_.ds-field-frame]:border-0!");
    // Dividers are the segments' start edges; the first segment has none.
    expect(segments(container)[1]!.className).toContain("border-s");
    expect(segments(container)[1]!.className).toContain("first:border-s-0");
    // The trailing Button takes its own width.
    expect(group.style.getPropertyValue("--field-group-columns")).toBe("minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) auto");
  });

  it("takes the segments' widths from columns", () => {
    const { container } = inProvider(<Search columns="2fr 1fr 1fr auto" />);
    expect(container.querySelector<HTMLElement>("[data-slot=field-group]")!.style.getPropertyValue("--field-group-columns")).toBe("2fr 1fr 1fr auto");
  });

  describe("keyboard", () => {
    it("Tab goes from segment to segment in order, with no stop of the group's own", () => {
      const { container } = inProvider(<Search />);
      const group = container.querySelector<HTMLElement>("[data-slot=field-group]")!;
      expect(tabStops(group)).toEqual([
        screen.getByRole("textbox", { name: "Where" }),
        screen.getByRole("textbox", { name: "Who" }),
        screen.getByRole("button", { name: /Size/ }),
        screen.getByRole("button", { name: "Search" }),
      ]);
      expect(group.hasAttribute("tabindex")).toBe(false);
    });

    it("a segment keeps its field's own keys: ArrowDown opens the select", () => {
      inProvider(
        <FieldGroup aria-label="Find a plinth">
          <Input label="Where" />
          <Select label="Size" items={SIZES} />
        </FieldGroup>,
      );
      const trigger = screen.getByRole("button", { name: /Size/ });
      act(() => trigger.focus());
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
      fireEvent.keyUp(trigger, { key: "ArrowDown" });
      expect(screen.getByRole("listbox")).toBeTruthy();
    });

    it("focus and an open popover turn the segment's edge the focus colour, never a ring", () => {
      const { container } = inProvider(<Search />);
      const edge = container.querySelector<HTMLElement>("[data-slot=field-group-edge]")!;
      expect(edge.getAttribute("aria-hidden")).toBe("true");
      expect(edge.className).toContain("group-focus-within/segment:border-ds-border-focused");
      expect(edge.className).toContain("group-has-[[data-open]]/segment:border-ds-border-focused");
      expect(edge.className).not.toMatch(/\bring-/);
    });
  });

  describe("invalid", () => {
    it("marks the segment and lists its message under the group, still described by its field", () => {
      const { container } = inProvider(<Search who="Give a name." />);
      const who = screen.getByRole("textbox", { name: "Who" });
      expect(who.getAttribute("aria-invalid")).toBe("true");
      const messages = container.querySelector<HTMLElement>("[data-slot=field-group-messages]")!;
      const error = within(messages).getByText("Give a name.");
      // Out of the segment, under the group…
      expect(segments(container)[1]!.textContent).not.toContain("Give a name.");
      // …and still the field's own description for assistive tech.
      const row = error.closest<HTMLElement>("[data-slot=field-error]")!;
      expect(who.getAttribute("aria-describedby")?.split(" ")).toContain(row.id);
      expect(segments(container)[1]!.className).toContain("has-[[data-invalid]]:bg-ds-background-danger");
    });

    it("lists messages in the order of the segments, whichever failed first", () => {
      const { container, rerender } = inProvider(<Search who="Give a name." />);
      rerender(
        <div>
          <DesignSystemProvider locale="en" navigate={vi.fn()}>
            <Search who="Give a name." where="Give a place." />
          </DesignSystemProvider>
        </div>,
      );
      const messages = container.querySelector<HTMLElement>("[data-slot=field-group-messages]")!;
      expect([...messages.querySelectorAll("[data-slot=field-error]")].map((row) => row.textContent)).toEqual(["Give a place.", "Give a name."]);
    });

    it("draws no message row while nothing is invalid", () => {
      const { container } = inProvider(<Search />);
      expect(container.querySelector("[data-slot=field-group-messages] [data-slot=field-error]")).toBeNull();
      expect(container.querySelector("[data-slot=field-group-messages]")!.className).toContain("[&:not(:has(>:not(:empty)))]:hidden");
    });

    it("keeps a description for assistive tech only", () => {
      inProvider(
        <FieldGroup aria-label="Find a plinth">
          <Input label="Where" description="A room or a wing." />
        </FieldGroup>,
      );
      const where = screen.getByRole("textbox", { name: "Where" });
      const id = where.getAttribute("aria-describedby")!;
      expect(document.getElementById(id)!.textContent).toBe("A room or a wing.");
    });
  });

  describe("right to left", () => {
    it("draws every edge with logical properties, so the group mirrors", () => {
      const { container } = inProvider(<Search />, "rtl");
      const classes = [container.querySelector("[data-slot=field-group]")!, ...segments(container), container.querySelector("[data-slot=field-group-action]")!]
        .map((el) => el.className)
        .join(" ");
      expect(classes).not.toMatch(/(^|\s)(border-[lr]|border-[lr]-|pl-|pr-|ml-|mr-|left-|right-|rounded-[lr]-)/);
      expect(classes).toContain("border-s");
      expect(screen.getByRole("textbox", { name: "Where" }).closest("[dir=rtl]")).toBeTruthy();
    });
  });

  describe("stacking", () => {
    it("stacks below 40rem of its own width by default, with the dividers moving to the top", () => {
      const { container } = inProvider(<Search />);
      expect(container.querySelector("[data-slot=field-group-root]")!.className).toContain("@container");
      expect(container.querySelector("[data-slot=field-group]")!.className).toContain("@max-[40rem]:grid-cols-1");
      expect(segments(container)[1]!.className).toContain("@max-[40rem]:border-t");
      expect(container.querySelector("[data-slot=field-group-action]")!.className).toContain("@max-[40rem]:[&>*]:w-full");
    });

    it.each(["30rem", "48rem"] as const)("stacks below %s when asked", (width) => {
      const { container } = inProvider(<Search stackBelow={width} />);
      expect(container.querySelector("[data-slot=field-group]")!.className).toContain(`@max-[${width}]:grid-cols-1`);
    });

    it("never stacks with stackBelow={false}", () => {
      const { container } = inProvider(<Search stackBelow={false} />);
      expect(container.querySelector("[data-slot=field-group]")!.className).not.toContain("@max-");
      expect(segments(container)[1]!.className).not.toContain("@max-");
    });
  });

  describe("disabled", () => {
    it("disables every field and the button", () => {
      const { container } = inProvider(<Search isDisabled />);
      expect((screen.getByRole("textbox", { name: "Where" }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("textbox", { name: "Who" }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("button", { name: /Size/ }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("button", { name: "Search" }) as HTMLButtonElement).disabled).toBe(true);
      const group = screen.getByRole("group", { name: "Find a plinth" });
      expect(group.getAttribute("aria-disabled")).toBe("true");
      expect(tabStops(container.querySelector<HTMLElement>("[data-slot=field-group]")!)).toEqual([]);
    });

    it("lets a field's own isDisabled win", () => {
      inProvider(
        <FieldGroup aria-label="Find a plinth" isDisabled>
          <Input label="Where" isDisabled={false} />
          <Input label="Who" />
        </FieldGroup>,
      );
      expect((screen.getByRole("textbox", { name: "Where" }) as HTMLInputElement).disabled).toBe(false);
      expect((screen.getByRole("textbox", { name: "Who" }) as HTMLButtonElement).disabled).toBe(true);
    });
  });

  it("gives every field the group's size and variant", () => {
    const { container } = inProvider(<Search size="large" variant="filled" />);
    const group = container.querySelector<HTMLElement>("[data-slot=field-group]")!;
    expect(group.getAttribute("data-size")).toBe("large");
    expect(group.getAttribute("data-variant")).toBe("filled");
    expect(segments(container)[0]!.querySelector(".ds-field-frame").getAttribute("data-variant")).toBe("filled");
  });

  it("warns once when the group has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    inProvider(
      <FieldGroup>
        <Input label="Where" />
      </FieldGroup>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("FieldGroup: no accessible name"));
    warn.mockRestore();
  });
});
