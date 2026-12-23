import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Button } from "./action/index";
import { DateField } from "./date/index";
import { Input, OtpField, TextArea } from "./form/index";
import { Pagination } from "./navigation/index";
import { Drawer, Menu } from "./overlay/index";
import { DesignSystemProvider } from "./provider";
import { ComboBox, Select } from "./selection/index";

// jsdom has no CSS.escape; React Aria uses it when a menu or a list opens.
beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const classes = (element: Element | null) => element!.className.split(/\s+/);
const ITEMS = [{ id: "a", label: "First" }, { id: "b", label: "Second" }];

/** jsdom has no media queries: the rules below 640px are checked by name. */
describe("fields hold 16px text on phones, so iPhone Safari does not zoom in", () => {
  it.each<[string, React.ReactElement]>([
    ["Input", <Input key="a" label="Name" />],
    ["Input, small", <Input key="b" label="Name" size="small" />],
    ["Input, code", <Input key="c" label="Code" textStyle="code" />],
    ["OtpField", <OtpField key="o" label="Code" />],
    ["TextArea", <TextArea key="d" label="Note" />],
    ["Input, number", <Input key="e" type="number" label="Count" />],
    ["Input, password", <Input key="f" type="password" label="Password" />],
    ["Input, phone", <Input key="g" type="tel" label="Phone" />],
    ["Input, search", <Input key="h" type="search" aria-label="Search" />],
    ["ComboBox", <ComboBox key="i" label="City" items={ITEMS} />],
  ])("%s", (_, ui) => {
    show(ui);
    const input = document.querySelector("input:not([type=hidden]), textarea");
    expect(classes(input)).toContain("max-sm:text-body-large");
  });

  it.each<[string, string, React.ReactElement]>([
    ["Select", "select-trigger", <Select key="a" label="City" items={ITEMS} />],
    ["DateField", "date-input", <DateField key="b" label="Day" />],
  ])("%s, which has no input, matches them", (_, slot, ui) => {
    show(ui);
    expect(classes(document.querySelector(`[data-slot='${slot}']`))).toContain("max-sm:text-body-large");
  });

  it("a multiple Select and a button that looks like a field match them too", () => {
    show(<><Select label="Cities" selectionMode="multiple" items={ITEMS} /><Button variant="field">All</Button></>);
    expect(document.querySelector("[class*='max-sm:text-body-large'] [data-slot=multi-select-placeholder]")).not.toBeNull();
    expect(classes(screen.getByRole("button", { name: "All" }))).toContain("max-sm:text-[16px]");
  });
});

describe("rows a finger can hit on phones", () => {
  it("a menu's items are 44px", async () => {
    show(<Menu trigger={<Button>Open</Button>} items={ITEMS} onAction={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(classes(await screen.findByRole("menuitem", { name: "First" }))).toEqual(expect.arrayContaining(["min-h-8", "max-sm:min-h-11"]));
  });

  it("a select's options are 44px", async () => {
    show(<Select label="City" items={ITEMS} />);
    fireEvent.click(screen.getByRole("button", { name: /City/ }));
    expect(classes(await screen.findByRole("option", { name: "First" }))).toEqual(expect.arrayContaining(["min-h-8", "max-sm:min-h-11"]));
  });
});

it("a small drawer is as wide as the phone", () => {
  show(<Drawer defaultOpen title="Record" size="small">Body</Drawer>);
  expect(classes(document.querySelector("[data-slot=drawer]"))).toEqual(expect.arrayContaining(["w-95", "max-sm:w-full"]));
});

it("the rows-per-page choice is not on phones; the pages are", () => {
  show(<Pagination page={1} pageSize={20} total={90} onPageChange={() => {}} onPageSizeChange={() => {}} />);
  expect(classes(document.querySelector("[data-slot=pagination-size]"))).toContain("max-sm:hidden");
  expect(classes(document.querySelector("[data-slot=pagination-pages]"))).not.toContain("max-sm:hidden");
});
