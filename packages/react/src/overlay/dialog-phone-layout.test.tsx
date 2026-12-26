import * as React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DatePicker } from "../date/index";
import { Form, Input, SearchField, TextArea } from "../form/index";
import { DesignSystemProvider } from "../provider";
import { Checkbox, Radio, RadioGroup, Select, Switch } from "../selection/index";
import { AlertDialog, Dialog, type DialogProps } from "./index";

/**
 * A dialog with fields fills a phone's screen; a question stays a box. What the frame does below 640px is CSS
 * (site/lab/dialog-phone.spec.ts sees it); here, which dialogs take it and that it holds while one is open.
 */

afterEach(cleanup);
const open = (children: React.ReactNode, props: Partial<DialogProps> = {}) =>
  render(<DesignSystemProvider><Dialog isOpen title="Edit" primaryAction={{ label: "Save" }} {...props}>{children}</Dialog></DesignSystemProvider>);
const modal = () => document.querySelector("[data-slot='dialog-modal']")!;
const fills = () => modal().getAttribute("data-phone-layout") === "fullscreen";
const CITIES = [{ id: "a", label: "Demo City" }];

describe("Dialog phoneLayout auto", () => {
  it.each<[string, React.ReactNode]>([
    ["an Input", <Input label="Name" />],
    ["an Input in a Form", <Form onSubmit={() => {}}><Input label="Name" /></Form>],
    ["a number", <Input type="number" label="Seats" />],
    ["a TextArea", <TextArea label="Note" />],
    ["a Select", <Select label="City" items={CITIES} />],
    ["a DatePicker", <DatePicker label="Day" />],
    ["a plain input", <input aria-label="Name" />],
    ["a plain select", <select aria-label="City"><option>Demo City</option></select>],
    ["a disabled field", <Input label="Name" isDisabled />],
    ["a field after a checkbox", <><Checkbox>Active</Checkbox><Input label="Name" /></>],
  ])("%s fills the screen", (_, children) => {
    open(children);
    expect(fills()).toBe(true);
  });

  it.each<[string, React.ReactNode]>([
    ["text", <p>Nothing to fill in.</p>],
    ["a search field", <SearchField aria-label="Search" />],
    ["a plain search input", <input type="search" aria-label="Search" />],
    ["a checkbox", <Checkbox>Send a copy</Checkbox>],
    ["a switch", <Switch>Active</Switch>],
    ["radios", <RadioGroup label="Format"><Radio value="a">A</Radio><Radio value="b">B</Radio></RadioGroup>],
    ["a toolbar's controls", <div role="toolbar" aria-label="Tools"><select aria-label="Show"><option>All</option></select></div>],
  ])("%s stays a box", (_, children) => {
    open(children);
    expect(fills()).toBe(false);
    expect(modal().className).not.toContain("max-sm:h-dvh");
  });

  it("one field under a danger action is a confirmation and stays a box; a form there fills", () => {
    open(<Input label="Type the name to delete it" />, { primaryAction: { label: "Delete", tone: "danger" } });
    expect(fills()).toBe(false);
    cleanup();
    open(<DatePicker label="Last day" />, { primaryAction: { label: "Delete", tone: "danger" } });
    expect(fills()).toBe(false);
    cleanup();
    open(<><Input label="Reason" /><TextArea label="Note" /></>, { primaryAction: { label: "Cancel order", tone: "danger" } });
    expect(fills()).toBe(true);
  });

  it.each(["small", "medium", "large", "xlarge"] as const)("size %s", (size) => {
    open(<Input label="Name" />, { size });
    expect(fills()).toBe(true);
    expect(modal().getAttribute("data-size")).toBe(size);
  });
});

describe("the layout holds while the dialog is open", () => {
  const dialog = (children: React.ReactNode, isOpen = true) => (
    <DesignSystemProvider><Dialog isOpen={isOpen} title="Edit" primaryAction={{ label: "Save" }}>{children}</Dialog></DesignSystemProvider>
  );

  it("a field that comes or goes later changes nothing", () => {
    const { rerender } = render(dialog(<p>Loading</p>));
    expect(fills()).toBe(false);
    rerender(dialog(<Input label="Name" />));
    expect(fills()).toBe(false);
    cleanup();
    const second = render(dialog(<Input label="Name" />));
    second.rerender(dialog(<p>Saved</p>));
    expect(fills()).toBe(true);
  });

  it("the next opening decides again", async () => {
    const { rerender } = render(dialog(<Input label="Name" />));
    expect(fills()).toBe(true);
    await act(async () => rerender(dialog(<p>Done</p>, false)));
    await act(async () => rerender(dialog(<p>Done</p>)));
    expect(fills()).toBe(false);
  });
});

describe("phoneLayout given", () => {
  it("fullscreen without a field, centered with one", () => {
    open(<p>Loading</p>, { phoneLayout: "fullscreen" });
    expect(fills()).toBe(true);
    cleanup();
    open(<Input label="Name" />, { phoneLayout: "centered" });
    expect(fills()).toBe(false);
  });

  it("changed while open: the same field stays, with its text and focus", () => {
    const { rerender } = open(<Input label="Name" />, { phoneLayout: "centered" });
    const field = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
    act(() => field.focus());
    rerender(<DesignSystemProvider><Dialog isOpen title="Edit" primaryAction={{ label: "Save" }} phoneLayout="fullscreen"><Input label="Name" /></Dialog></DesignSystemProvider>);
    expect(fills()).toBe(true);
    expect(screen.getByRole("textbox", { name: "Name" })).toBe(field);
    expect(document.activeElement).toBe(field);
  });
});

it("AlertDialog is a question: always a box", () => {
  render(<DesignSystemProvider><AlertDialog isOpen title="Discard changes?" confirmLabel="Discard" onConfirm={() => {}}>Your changes are lost.</AlertDialog></DesignSystemProvider>);
  expect(fills()).toBe(false);
});
