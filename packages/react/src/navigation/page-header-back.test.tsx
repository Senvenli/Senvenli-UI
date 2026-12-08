import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { PageHeader, PageHeaderBar, PageHeaderProvider } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PageHeader back", () => {
  it("renders a link named by its label before the title", () => {
    render(<PageHeader back={{ href: "/vehicles", label: "Back to Vehicles" }} title="Vehicle VH-204" />);
    const link = screen.getByRole("link", { name: "Back to Vehicles" });
    expect(link.getAttribute("href")).toBe("/vehicles");
    const heading = screen.getByRole("heading", { level: 1, name: "Vehicle VH-204" });
    expect(link.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(link.closest("[data-slot=page-header-back-row]")).toBeTruthy();
  });

  it("keeps the description in the title's column, beside the link", () => {
    render(<PageHeader back={{ href: "/vehicles", label: "Back to Vehicles" }} title="Vehicle VH-204" description="Added in May" />);
    const column = screen.getByText("Added in May").closest("[data-slot=page-header-text]");
    expect(column).toBeTruthy();
    expect(within(column as HTMLElement).queryByRole("link")).toBeNull();
  });

  it("goes through the app's router without onPress, and onPress replaces it", () => {
    const navigate = vi.fn();
    const onPress = vi.fn();
    const { rerender } = render(
      <DesignSystemProvider navigate={navigate}>
        <PageHeader back={{ href: "/vehicles", label: "Back to Vehicles" }} title="Vehicle VH-204" />
      </DesignSystemProvider>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Back to Vehicles" }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0]![0]).toBe("/vehicles");
    rerender(
      <DesignSystemProvider navigate={navigate}>
        <PageHeader back={{ href: "/vehicles", label: "Back to Vehicles", onPress }} title="Vehicle VH-204" />
      </DesignSystemProvider>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Back to Vehicles" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("shows the link in the shell's bar with the title", () => {
    render(
      <PageHeaderProvider>
        <PageHeaderBar menuLabel="Open menu" onMenuPress={() => {}} />
        <main>
          <PageHeader back={{ href: "/vehicles", label: "Back to Vehicles" }} title="Vehicle VH-204" />
        </main>
      </PageHeaderProvider>,
    );
    const bar = screen.getByRole("banner");
    expect(within(bar).getByRole("link", { name: "Back to Vehicles" })).toBeTruthy();
    expect(within(screen.getByRole("main")).queryByRole("link")).toBeNull();
  });

  it("lets breadcrumbs win over back, with a dev warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const props = {
      title: "Vehicle VH-204",
      back: { href: "/vehicles", label: "Back to Vehicles" },
      breadcrumbs: [{ label: "Vehicles", href: "/vehicles" }, { label: "VH-204" }],
    } as unknown as React.ComponentProps<typeof PageHeader>;
    render(<PageHeader {...props} />);
    expect(screen.queryByRole("link", { name: "Back to Vehicles" })).toBeNull();
    expect(screen.getByRole("link", { name: "Vehicles" })).toBeTruthy();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("breadcrumbs win"));
  });

  it("rejects back and breadcrumbs together at the type level", () => {
    // @ts-expect-error back and breadcrumbs are mutually exclusive
    const el = <PageHeader title="t" back={{ href: "/", label: "Back" }} breadcrumbs={[{ label: "Home" }]} />;
    expect(el).toBeTruthy();
  });
});
