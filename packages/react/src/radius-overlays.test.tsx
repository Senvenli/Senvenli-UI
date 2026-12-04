import * as React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "./action/index";
import { AlertDialog, Dialog, Drawer, Menu, Popover, toast } from "./overlay/index";
import { clearToastsForTests } from "./overlay/toast";
import { DesignSystemProvider } from "./provider";

afterEach(() => {
  cleanup();
  act(() => clearToastsForTests());
});

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

describe("radius on overlays (group B1)", () => {
  it("Popover and Menu: the panel and --ds-surface-radius for the rows inside", () => {
    render(
      <DesignSystemProvider>
        <Popover trigger={<Button>Filters</Button>} defaultOpen title="Filters" radius="small">Body</Popover>
      </DesignSystemProvider>,
    );
    expect(slot("popover").className).toContain("rounded-ds-small");
    expect(slot("popover").className).toContain("[--ds-surface-radius:var(--ds-radius-small)]");
    cleanup();
    render(
      <DesignSystemProvider defaults={{ radius: "none" }}>
        <Menu trigger={<Button>More</Button>} isOpen items={[{ id: "a", label: "Rename" }]} />
      </DesignSystemProvider>,
    );
    expect(slot("menu-popover").className).toContain("rounded-none");
  });

  it("full stops at the largest surface corner: a panel never becomes a pill", () => {
    render(
      <DesignSystemProvider>
        <Dialog defaultOpen title="Edit" radius="full">Body</Dialog>
      </DesignSystemProvider>,
    );
    expect(slot("dialog-modal").className).toContain("rounded-ds-xlarge");
    expect(slot("dialog-modal").className).not.toContain("rounded-ds-full");
  });

  it("Dialog and AlertDialog take radius; with none set they keep the design", () => {
    render(
      <DesignSystemProvider>
        <AlertDialog defaultOpen title="Delete project?" confirmLabel="Delete" onConfirm={vi.fn()} radius="medium">Gone for good.</AlertDialog>
      </DesignSystemProvider>,
    );
    expect(slot("dialog-modal").className).toContain("rounded-ds-medium");
    cleanup();
    render(<DesignSystemProvider><Dialog defaultOpen title="Edit">Body</Dialog></DesignSystemProvider>);
    expect(slot("dialog-modal").className).toContain("rounded-ds-xlarge");
  });

  it("Drawer: only the edge that faces the page takes the radius", () => {
    render(<DesignSystemProvider><Drawer defaultOpen title="Order" radius="large">Body</Drawer></DesignSystemProvider>);
    expect(slot("drawer").className).toContain("rounded-s-ds-large");
    cleanup();
    render(<DesignSystemProvider><Drawer defaultOpen title="Order" position="bottom" radius="none">Body</Drawer></DesignSystemProvider>);
    expect(slot("drawer").className).toContain("rounded-t-none");
  });

  it("toasts follow the provider's radius", () => {
    render(<DesignSystemProvider defaults={{ radius: "small" }}><span /></DesignSystemProvider>);
    act(() => {
      toast("Saved");
    });
    expect(slot("toast").className).toContain("rounded-ds-small");
  });
});
