import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Dialog } from "../overlay/index";
import { DesignSystemProvider } from "../provider";
import { PageHeader, PageHeaderBar, PageHeaderProvider, type PageHeaderAction, type PageHeaderProps } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** jsdom has no layout or media queries: `phone` answers the 640px question; the classes are checked by name. */
function show(props: PageHeaderProps, { phone = false, children }: { phone?: boolean; children?: React.ReactNode } = {}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone && query.includes("639"), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  }));
  return render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <PageHeaderProvider>
        <PageHeaderBar menuLabel="Open menu" onMenuPress={() => {}} />
        <main><PageHeader {...props} />{children}</main>
      </PageHeaderProvider>
    </DesignSystemProvider>,
  );
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot='${name}']`)!;
const names = () => within(slot("page-header-actions")).getAllByRole("button").map((button) => button.getAttribute("aria-label") ?? button.textContent);
const press = (element: Element) => {
  fireEvent.keyDown(element, { key: "Enter" });
  fireEvent.keyUp(element, { key: "Enter" });
};

const action = (id: string, more: Partial<PageHeaderAction> = {}) =>
  ({ id, label: id[0]!.toUpperCase() + id.slice(1), icon: "pencil", onPress: vi.fn(), ...more }) as PageHeaderAction;

describe("PageHeader actions as data", () => {
  it("from 640px: every action with its text, the main one last", () => {
    show({ title: "Invoice", primaryAction: action("send"), secondaryActions: [action("edit"), action("print")] });
    expect(names()).toEqual(["Edit", "Print", "Send"]);
    expect(slot("page-header-primary-action").textContent).toBe("Send");
    expect(slot("page-header-primary-action").getAttribute("data-variant")).toBe("primary");
  });

  it("on a phone: the main action and a single other one are icons with their names, rendered once", () => {
    const edit = action("edit", { "data-tour-id": "edit" } as Partial<PageHeaderAction>);
    show({ title: "Invoice", primaryAction: action("send"), secondaryActions: [edit] }, { phone: true });
    expect(names()).toEqual(["Edit", "Send"]);
    expect(slot("page-header-actions").textContent).toBe("");
    expect(document.querySelectorAll("[data-tour-id=edit]")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(edit.onPress).toHaveBeenCalledTimes(1);
  });

  it("on a phone: two or more others are a menu that works from the keyboard", async () => {
    const edit = action("edit");
    const print = action("print", { isPending: true });
    show({ title: "Invoice", primaryAction: action("send"), secondaryActions: [edit, print] }, { phone: true });
    expect(names()).toEqual(["More actions", "Send"]);
    const more = screen.getByRole("button", { name: "More actions" });
    act(() => more.focus());
    press(more);
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Edit", "Print"]);
    expect(items[1]!.getAttribute("aria-disabled")).toBe("true");
    press(items[0]!);
    expect(edit.onPress).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(more));
  });

  it("hideOnPhone leaves an action out of the bar on a phone only", () => {
    const secondaryActions = [action("routes", { hideOnPhone: true } as Partial<PageHeaderAction>), action("edit")];
    show({ title: "Countries", secondaryActions });
    expect(names()).toEqual(["Routes", "Edit"]);
    cleanup();
    // The one left is an icon, not a menu of one.
    show({ title: "Countries", secondaryActions }, { phone: true });
    expect(names()).toEqual(["Edit"]);
    cleanup();
    show({ title: "Countries", secondaryActions: secondaryActions.slice(0, 1) }, { phone: true });
    expect(slot("page-header-actions").childElementCount).toBe(0);
  });

  it("actionsLabel names the three dots", () => {
    show({ title: "Invoice", actionsLabel: "Invoice actions", secondaryActions: [action("edit"), action("print")] }, { phone: true });
    expect(names()).toEqual(["Invoice actions"]);
  });

  it("an action with items opens a menu and reports the chosen item", async () => {
    const onAction = vi.fn();
    const exporting = { id: "export", label: "Export", icon: "download", items: [{ id: "csv", label: "CSV" }, { id: "pdf", label: "PDF" }], onAction } as const;
    show({ title: "Invoices", secondaryActions: [exporting] }, { phone: true });
    press(screen.getByRole("button", { name: "Export" }));
    press(await screen.findByRole("menuitem", { name: "PDF" }));
    expect(onAction).toHaveBeenCalledWith("pdf");
  });

  it("an action with href is a link", () => {
    show({ title: "Countries", secondaryActions: [{ id: "routes", label: "Routes", icon: "route", href: "/routes" }] });
    expect(screen.getByRole("link", { name: "Routes" }).getAttribute("href")).toBe("/routes");
  });

  it.each([1, 2])("focus returns to the button on screen after a dialog closes (%i secondary)", async (count) => {
    const buttonRef = React.createRef<HTMLElement>();
    function Page() {
      const [isOpen, setOpen] = React.useState(false);
      const actions = [action("edit", { onPress: () => setOpen(true), buttonRef } as Partial<PageHeaderAction>), action("print")].slice(0, count);
      return (
        <>
          <PageHeader title="Invoice" secondaryActions={actions} />
          <Dialog title="Edit invoice" isOpen={isOpen} onOpenChange={setOpen} returnFocusRef={buttonRef}>Body</Dialog>
        </>
      );
    }
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("639"), media: query, addEventListener() {}, removeEventListener() {} }));
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <PageHeaderProvider><PageHeaderBar menuLabel="Open menu" onMenuPress={() => {}} /><Page /></PageHeaderProvider>
      </DesignSystemProvider>,
    );
    const button = screen.getByRole("button", { name: count === 1 ? "Edit" : "More actions" });
    expect(buttonRef.current).toBe(button);
    act(() => button.focus());
    press(button);
    if (count === 2) press(await screen.findByRole("menuitem", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(button));
  });
});

describe("PageHeaderBar on a phone", () => {
  const marked = () => slot("page-header-bar").querySelector("[data-one-row]") !== null;

  it("without back: the menu button and the actions first, the title in a full row under them", () => {
    show({ title: "Invoices", description: "All invoices", primaryAction: action("send") });
    const bar = slot("page-header-bar");
    expect(slot("page-header-start").parentElement).toBe(bar);
    expect(slot("page-header-actions").parentElement).toBe(bar);
    const page = "max-sm:[&:not(:has([data-slot=page-header-back-row]))";
    expect(bar.className.split(" ")).toEqual(expect.arrayContaining([
      `${page}]:flex-wrap`, `${page}>[data-slot=page-header-start]]:contents`,
      `${page}_[data-slot=page-header-title]]:order-1`, `${page}_[data-slot=page-header-title]]:basis-full`,
    ]));
    // Only a title beside a back link is cut.
    expect(slot("page-header-title").className.split(" ").filter((rule) => rule.endsWith(":truncate")).every((rule) => rule.includes("page-header-back-row"))).toBe(true);
  });

  it("with back: shares one row, unless the page passes its own actions", () => {
    show({ title: "Invoice", back: { href: "/invoices", label: "Back to Invoices" }, primaryAction: action("send"), status: "Saved" });
    expect(marked()).toBe(true);
    expect(slot("page-header-status").textContent).toBe("Saved");
    expect(slot("page-header-bar").className.split(" ")).toContain("has-[[data-one-row]]:flex-row");
    // The title keeps 8rem: a status that leaves less goes under it.
    expect(slot("page-header-bar").className.split(" ")).toEqual(expect.arrayContaining([
      "max-sm:has-[[data-one-row]]:flex-wrap", "max-sm:has-[[data-one-row]]:[&>[data-slot=page-header-start]]:basis-32",
    ]));
    cleanup();
    show({ title: "Invoices", primaryAction: action("send"), actions: <input aria-label="Search" /> });
    expect(marked()).toBe(false);
  });

  it("never cuts the status, which may hold a button", () => {
    show({ title: "Settings", status: <>Could not save <button type="button">Retry</button></> }, { phone: true });
    expect(within(slot("page-header-status")).getByRole("button", { name: "Retry" })).toBeTruthy();
    expect(slot("page-header-status").className).not.toMatch(/truncate|overflow-hidden/);
  });

  it("hides the menu button on a page with a way back, on phones only", () => {
    show({ title: "Invoice", back: { href: "/invoices", label: "Back to Invoices" } });
    expect(slot("page-header-menu").className.split(" ")).toContain("max-sm:group-has-[[data-slot=page-header-back-row]]/start:hidden");
    expect(slot("page-header-menu").className.split(" ")).not.toContain("group-has-[[data-slot=page-header-back-row]]/start:hidden");
    expect(slot("page-header-menu").parentElement!.querySelector("[data-slot=page-header-back-row]")).not.toBeNull();
  });

  it("can leave the line under the title out", () => {
    show({ title: "Invoice", description: "Due June 30", phoneDescription: "hidden" });
    expect(slot("page-header-text").getAttribute("data-phone-description")).toBe("hidden");
    cleanup();
    show({ title: "Invoice", description: "Due June 30" });
    expect(slot("page-header-text").hasAttribute("data-phone-description")).toBe(false);
  });
});

it("outside a bar the actions keep their text on a phone too", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }));
  render(<PageHeader title="Invoice" primaryAction={action("send")} secondaryActions={[action("edit"), action("print")]} />);
  expect(within(slot("page-header-inline-actions")).getAllByRole("button").map((button) => button.textContent)).toEqual(["Edit", "Print", "Send"]);
});
