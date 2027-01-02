import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { GridList } from "../collection";
import { DesignSystemProvider } from "../provider";
import { DescriptionList, Icon, Text, VisuallyHidden } from "./index";

afterEach(cleanup);
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en">{ui}</DesignSystemProvider>).container;
const slot = (root: Element, name: string) => root.querySelector(`[data-slot='${name}']`)!;

describe("DescriptionList align and isTotal", () => {
  const items = [{ label: "Desk", value: "$10" }, { label: "Total", value: "$10", isTotal: true }];
  it("marks the values' end and the total, in rows only", () => {
    const rows = show(<DescriptionList items={items} align="end" />);
    expect(slot(rows, "description-list").getAttribute("data-align")).toBe("end");
    const [desk, total] = [...rows.querySelectorAll("[data-slot='description-list-item']")];
    expect(desk!.hasAttribute("data-total")).toBe(false);
    expect(total!.hasAttribute("data-total")).toBe(true);
    expect(total!.className).toContain("border-ds-border-bold");
    cleanup();
    const stacked = show(<DescriptionList items={items} align="end" layout="stacked" />);
    expect(slot(stacked, "description-list").hasAttribute("data-align")).toBe(false);
    expect(stacked.querySelector("[data-total]")).toBeNull();
  });
});

describe("Icon tile", () => {
  it("stands on a ground in its color and keeps its name and size", () => {
    const root = show(<Icon name="truck" color="success" size="large" tile="circle" label="Delivered" />);
    expect(slot(root, "icon-tile").className).toContain("bg-ds-background-success");
    expect(slot(root, "icon-tile").className).toContain("rounded-ds-full");
    expect(screen.getByRole("img", { name: "Delivered" }).getAttribute("class")).toContain("size-6");
  });
  it("without tile there is no ground", () => {
    expect(slot(show(<Icon name="truck" />), "icon-tile")).toBeNull();
  });
});

describe("VisuallyHidden live", () => {
  it("is a status or an alert, and neither without it", () => {
    show(
      <>
        <VisuallyHidden live="polite">Saved</VisuallyHidden>
        <VisuallyHidden live="assertive">Failed</VisuallyHidden>
        <VisuallyHidden>Plain</VisuallyHidden>
      </>,
    );
    expect(screen.getByRole("status").getAttribute("aria-live")).toBe("polite");
    expect(screen.getByRole("status").textContent).toBe("Saved");
    expect(screen.getByRole("alert").getAttribute("aria-live")).toBe("assertive");
    expect(screen.getByText("Plain").hasAttribute("role")).toBe(false);
  });
});

describe("Text maxLines", () => {
  it("clamps to the lines and takes the place of truncate", () => {
    const text = slot(show(<Text maxLines={3} truncate>Long</Text>), "text");
    expect(text.className).toContain("line-clamp-3");
    expect(text.className.split(" ")).not.toContain("truncate");
  });
});

describe("GridList variant", () => {
  const list = (props: object) => slot(show(<GridList aria-label="Devices" items={[{ id: "a" }]} renderItem={({ id }: { id: string }) => ({ id, title: "Tablet" })} {...props} />), "list");
  it("flat drops the box; rows that act keep an inset for their hover ground", () => {
    const flat = list({ variant: "flat" });
    expect(flat.getAttribute("data-variant")).toBe("flat");
    expect(flat.className).not.toContain("shadow-ds-raised");
    expect(slot(flat, "list-item").className).toContain("px-0");
    cleanup();
    expect(slot(list({ variant: "flat", selectionMode: "single" }), "list-item").className).toContain("px-ds-100");
    cleanup();
    const raised = list({});
    expect(raised.className).toContain("shadow-ds-raised");
    expect(slot(raised, "list-item").className).toContain("px-ds-200");
  });
});
