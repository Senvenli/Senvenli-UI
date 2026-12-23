import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Stat } from "./index";

afterEach(cleanup);

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const drawing = () => screen.getByRole("button", { name: "About Revenue" }).querySelector("svg")!.innerHTML;

describe("Stat helpIcon", () => {
  it("is info by default", () => {
    show(<Stat label="Revenue" value="$48,920" help="Paid invoices." />);
    const usual = drawing();
    cleanup();
    show(<Stat label="Revenue" value="$48,920" help="Paid invoices." helpIcon="info" />);
    expect(drawing()).toBe(usual);
  });

  it("changes the drawing only: the name and the explanation stay", async () => {
    show(<Stat label="Revenue" value="$48,920" help="Paid invoices." />);
    const usual = drawing();
    cleanup();
    show(<Stat label="Revenue" value="$48,920" help="Paid invoices." helpIcon="wallet" />);
    expect(drawing()).not.toBe(usual);
    fireEvent.click(screen.getByRole("button", { name: "About Revenue" }));
    expect((await screen.findByRole("dialog")).textContent).toContain("Paid invoices.");
  });
});
