import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Sidebar, SidebarHeader, SidebarItem, SidebarSearch } from "./index";

afterEach(cleanup);

const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const ITEMS = [{ id: "home", label: "Home", icon: "house" as const, href: "#" }];

function press(element: HTMLElement) {
  act(() => {
    fireEvent.pointerDown(element, { pointerType: "mouse", button: 0 });
    fireEvent.pointerUp(element, { pointerType: "mouse", button: 0 });
    fireEvent.click(element);
  });
}

describe("SidebarSearch", () => {
  it("a row under the brand, named by its label, that opens the app's search", () => {
    const onPress = vi.fn();
    inLocale(<Sidebar brand="Acme" items={ITEMS} search={<SidebarSearch label="Search…" onPress={onPress} />} />);
    const nav = screen.getByRole("navigation", { name: "Main menu" });
    const row = within(nav).getByRole("button", { name: "Search…" });
    expect(row.getAttribute("data-slot")).toBe("sidebar-search");
    // Under the brand, before the links.
    const brand = nav.querySelector("[data-slot='sidebar-brand']")!;
    const tree = nav.querySelector("[data-slot='sidebar-tree']")!;
    expect(brand.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(row.compareDocumentPosition(tree) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("no keys without shortcut; with one, keycaps at the end and aria-keyshortcuts", () => {
    inLocale(<Sidebar brand="Acme" items={ITEMS} search={<SidebarSearch label="Search…" onPress={() => {}} />} />);
    expect(document.querySelector("[data-slot='sidebar-search-keys']")).toBeNull();
    expect(screen.getByRole("button", { name: "Search…" }).hasAttribute("aria-keyshortcuts")).toBe(false);
    cleanup();
    inLocale(<Sidebar brand="Acme" items={ITEMS} search={<SidebarSearch label="Search…" shortcut="k" onPress={() => {}} />} />);
    const row = screen.getByRole("button", { name: "Search…" });
    // jsdom is not an Apple platform: Ctrl.
    expect(row.getAttribute("aria-keyshortcuts")).toBe("Control+K");
    const keys = row.querySelector("[data-slot='sidebar-search-keys']")!;
    expect(keys.getAttribute("aria-hidden")).toBe("true");
    expect([...keys.querySelectorAll("kbd")].map((key) => key.textContent)).toEqual(["Ctrl", "K"]);
  });

  it("collapsed: the icon alone, the label kept as its name, the keys hidden", () => {
    inLocale(<Sidebar brand="Acme" items={ITEMS} defaultCollapsed search={<SidebarSearch label="Search…" shortcut="K" onPress={() => {}} />} />);
    const nav = screen.getByRole("navigation", { name: "Main menu" });
    expect(nav.hasAttribute("data-collapsed")).toBe(true);
    const row = within(nav).getByRole("button", { name: "Search…" });
    expect(row.querySelector("[data-slot='sidebar-search-label']")!.className).toContain("group-data-[collapsed]/sidebar:sr-only");
    expect(row.querySelector("[data-slot='sidebar-search-keys']")!.className).toContain("group-data-[collapsed]/sidebar:hidden");
  });

  it("as a child after SidebarHeader, the same row in the same place", () => {
    inLocale(
      <Sidebar>
        <SidebarHeader>Acme</SidebarHeader>
        <SidebarSearch label="Search…" onPress={() => {}} />
        <SidebarItem id="home" label="Home" icon="house" href="#" />
      </Sidebar>,
    );
    const nav = screen.getByRole("navigation", { name: "Main menu" });
    const row = within(nav).getByRole("button", { name: "Search…" });
    expect(row.closest("[data-slot='sidebar-tree']")).toBeNull();
    expect(row.closest("[data-slot='sidebar-search-row']")).not.toBeNull();
  });

  it("in the phone panel the press opens the search and closes the panel", () => {
    const order: string[] = [];
    inLocale(
      <Sidebar
        brand="Acme"
        items={ITEMS}
        isMobileOpen
        onMobileOpenChange={(open) => order.push(`panel:${open}`)}
        search={<SidebarSearch label="Search…" onPress={() => order.push("search")} />}
      />,
    );
    const panel = screen.getByRole("dialog");
    press(within(panel).getByRole("button", { name: "Search…" }));
    expect([...order].sort()).toEqual(["panel:false", "search"]);
  });

  it("outside a Sidebar it says where it belongs", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => inLocale(<SidebarSearch label="Search…" onPress={() => {}} />)).toThrow(/Sidebar's search/);
    error.mockRestore();
  });
});
