import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "../action/button";
import { Menu, Popover } from "../overlay/floating";
import { Field, FormRow } from "./index";
import { TextField } from "./text-field";

afterEach(cleanup);

describe("FormRow layout=inline", () => {
  it("is a named group; every child gets its own item, null children none", () => {
    render(
      <FormRow layout="inline" aria-label="Filter invoices">
        <TextField label="Customer" />
        {null}
        {false}
        <Button>Apply</Button>
      </FormRow>,
    );
    const group = screen.getByRole("group", { name: "Filter invoices" });
    expect(group.getAttribute("data-layout")).toBe("inline");
    const items = group.querySelectorAll(":scope > [data-slot='form-row-item']");
    expect(items).toHaveLength(2);
    expect(items[1]!.querySelector("button")!.textContent).toBe("Apply");
  });

  it("hands its size to every field and button", () => {
    render(
      <FormRow layout="inline" size="small" aria-label="Filters">
        <TextField label="Customer" />
        <Button>Apply</Button>
      </FormRow>,
    );
    expect(screen.getByRole("button", { name: "Apply" }).getAttribute("data-size")).toBe("small");
    const frame = screen.getByRole("textbox", { name: "Customer" }).closest("[class*='min-h-ds-control']");
    expect(frame!.className).toContain("min-h-ds-control-compact");
  });

  it("a Field inside marks its parts as the library's fields do", () => {
    render(
      <FormRow layout="inline" aria-label="Filters">
        <Field label="Reference" description="From the receipt">
          <input />
        </Field>
      </FormRow>,
    );
    const field = screen.getByRole("textbox", { name: "Reference" }).parentElement!;
    expect(field.getAttribute("data-slot")).toBe("field");
    expect(field.className).toContain("ds-field-stack");
    expect(field.querySelector("[data-slot='field-label']")!.textContent).toBe("Reference");
    expect(field.querySelector("[data-slot='field-description']")!.textContent).toBe("From the receipt");
  });

  it("the default layout keeps its markup: no group, no items", () => {
    const html = renderToStaticMarkup(
      <FormRow>
        <input aria-label="First" />
        <input aria-label="Last" />
      </FormRow>,
    );
    expect(html).toBe(
      '<div data-slot="form-row" class="@container"><div class="grid grid-cols-1 gap-ds-200 @min-[360px]:grid-cols-2"><input aria-label="First"/><input aria-label="Last"/></div></div>',
    );
  });
});

describe("Field around a Menu or Popover", () => {
  it("names the trigger by the label and its own value, and describes it by the hint", () => {
    render(
      <Field label="Changed by" description="Who made the change">
        <Menu trigger={<Button>Anyone</Button>} items={[{ id: "a", label: "Anyone" }, { id: "b", label: "Mira Kovač" }]} />
      </Field>,
    );
    const trigger = screen.getByRole("button", { name: "Changed by Anyone" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("true");
    const hint = document.getElementById(trigger.getAttribute("aria-describedby")!.split(" ").at(-1)!);
    expect(hint!.textContent).toBe("Who made the change");
    // The label is not a `for` label (its click would open the menu); its click focuses the trigger.
    const label = screen.getByText("Changed by").closest("label")!;
    expect(label.hasAttribute("for")).toBe(false);
    fireEvent.click(label);
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("links the error to the trigger and keeps the trigger's own id and name wiring", () => {
    render(
      <Field label="Range" errorMessage="Pick a range">
        <Popover trigger={<Button id="range-trigger">Last 7 days</Button>}>
          <p>Choose</p>
        </Popover>
      </Field>,
    );
    const trigger = screen.getByRole("button", { name: "Range Last 7 days" });
    expect(trigger.id).toBe("range-trigger");
    expect(trigger.hasAttribute("aria-invalid")).toBe(false);
    const error = document.getElementById(trigger.getAttribute("aria-describedby")!.split(" ").at(-1)!);
    expect(error!.textContent).toBe("Pick a range");
  });

  it("a single plain control is wired as before", () => {
    render(
      <Field label="Code">
        <input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Code" });
    expect(document.querySelector(`label[for="${input.id}"]`)).not.toBeNull();
  });
});
