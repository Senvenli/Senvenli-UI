import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Card, CardFooter } from "../display/index";
import { EmptyState } from "../feedback/index";
import { FormFooter } from "../form/index";
import { AlertDialog, Dialog, Drawer } from "../overlay/index";
import { DesignSystemProvider } from "../provider";
import { ActionGroup, Button } from "./index";

/**
 * jsdom has no layout, so a small one stands in: in a row that is not stacked, each action takes 10px a letter and moves
 * to the next line when the row's `width` is used up.
 */
let width = 1000;
beforeEach(() => {
  width = 1000;
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(36);
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    let line = 0;
    let used = 0;
    for (const action of [...(this.parentElement?.children ?? [])]) {
      const own = (action.textContent ?? "").length * 10;
      if (used > 0 && used + own > width) {
        line += 1;
        used = 0;
      }
      used += own;
      if (action === this) break;
    }
    return line * 44;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const row = (slot: string) => document.querySelector<HTMLElement>(`[data-slot='${slot}']`)!;
const three = <><Button>Discard changes</Button><Button>Save as draft</Button><Button variant="primary">Publish article</Button></>;

describe("ActionGroup", () => {
  it("is a row while everything fits, and one full-width column when not, also with three actions", () => {
    const { rerender } = show(<ActionGroup>{three}</ActionGroup>);
    expect(row("action-group").hasAttribute("data-stacked")).toBe(false);
    // Two of the three would still fit on the first line: the row stacks as a whole, never two and one.
    width = 300;
    rerender(<DesignSystemProvider locale="en" navigate={vi.fn()}><ActionGroup>{three}</ActionGroup></DesignSystemProvider>);
    expect(row("action-group").hasAttribute("data-stacked")).toBe(true);
    expect(row("action-group").className.split(" ")).toEqual(expect.arrayContaining(["data-[stacked]:flex-col-reverse", "data-[stacked]:[&>*]:w-full"]));
    width = 1000;
    rerender(<DesignSystemProvider locale="en" navigate={vi.fn()}><ActionGroup>{three}</ActionGroup></DesignSystemProvider>);
    expect(row("action-group").hasAttribute("data-stacked")).toBe(false);
  });

  it("fills the row on a phone, only a row of two or more buttons that is not stacked", () => {
    show(<ActionGroup>{three}</ActionGroup>);
    const fill = row("action-group").className.split(" ").filter((rule) => rule.startsWith("max-sm:"));
    expect(fill.map((rule) => rule.slice(rule.lastIndexOf(":") + 1))).toEqual(["flex-1", "min-w-max"]);
    const selects = (html: string) => {
      const host = document.createElement("div");
      host.innerHTML = html;
      const selector = fill[0]!.slice("max-sm:[&".length, fill[0]!.lastIndexOf("]"));
      return host.querySelectorAll(`div${selector}`).length;
    };
    expect(selects("<div><button>A</button><a>B</a></div>")).toBe(2);
    expect(selects("<div data-stacked><button>A</button><button>B</button></div>")).toBe(0);
    expect(selects("<div><button>A</button></div>")).toBe(0);
    expect(selects("<div><span>Saved</span><button>A</button></div>")).toBe(0);
    expect(selects("<div><button data-icon-only>A</button><button>B</button></div>")).toBe(1);
  });

  it("puts the main action on top: the last one with align end, the first one otherwise", () => {
    show(<ActionGroup align="start">{three}</ActionGroup>);
    expect(row("action-group").className.split(" ")).toContain("data-[stacked]:flex-col");
    expect(row("action-group").className).not.toContain("flex-col-reverse");
  });
});

describe("the library's own action rows", () => {
  beforeEach(() => {
    width = 80;
  });
  const noop = () => {};

  it.each<[string, string, React.ReactElement]>([
    ["AlertDialog", "alert-dialog-footer", <AlertDialog key="a" defaultOpen title="Delete?" confirmLabel="Delete the project" onConfirm={noop}>Body</AlertDialog>],
    ["Dialog", "dialog-footer", <Dialog key="b" defaultOpen title="Edit" primaryAction={{ label: "Save" }}>Body</Dialog>],
    ["Dialog with its own footer", "dialog-footer", <Dialog key="c" defaultOpen title="Edit" footer={three}>Body</Dialog>],
    ["Drawer", "drawer-footer", <Drawer key="d" defaultOpen title="Edit" footer={three}>Body</Drawer>],
    ["CardFooter", "card-footer", <Card key="e"><CardFooter>{three}</CardFooter></Card>],
    ["FormFooter", "form-footer", <FormFooter key="f">{three}</FormFooter>],
    ["EmptyState", "empty-state-actions", <EmptyState key="g" icon="inbox" title="Nothing here" primaryAction={<Button>Open settings</Button>} secondaryAction={<Button>Try again</Button>} />],
  ])("%s stacks", (_, slot, ui) => {
    show(ui);
    expect(row(slot).hasAttribute("data-stacked")).toBe(true);
  });

  it("the Drawer's question about unsaved changes stacks", async () => {
    show(<Drawer defaultOpen title="Edit" hasUnsavedChanges>Body</Drawer>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await screen.findByRole("alertdialog");
    expect(row("drawer-unsaved-actions").hasAttribute("data-stacked")).toBe(true);
  });

  it("one action, or a row that also holds something else, is left alone", () => {
    show(<Dialog defaultOpen title="Edit" secondaryAction={null} primaryAction={{ label: "Save everything" }}>Body</Dialog>);
    expect(row("dialog-footer").hasAttribute("data-stacked")).toBe(false);
    cleanup();
    show(<FormFooter><span>Last saved yesterday</span><Button>Save everything</Button></FormFooter>);
    expect(row("form-footer").hasAttribute("data-stacked")).toBe(false);
  });
});
