import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EmptyState } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("EmptyState autoFocusTitle", () => {
  it("moves focus to the heading when it appears; the heading is focusable by script only", () => {
    render(<EmptyState icon="mail-check" headingLevel={2} autoFocusTitle title="Check your email" />);
    const heading = screen.getByRole("heading", { level: 2, name: "Check your email" });
    expect(document.activeElement).toBe(heading);
    expect(heading.getAttribute("tabindex")).toBe("-1");
  });

  it("leaves focus and the title alone without it", () => {
    render(<EmptyState icon="inbox" headingLevel={2} title="No messages" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(document.activeElement).not.toBe(heading);
    expect(heading.hasAttribute("tabindex")).toBe(false);
  });

  it("focuses once: a re-render does not move focus back", () => {
    const { rerender } = render(<EmptyState icon="mail-check" headingLevel={2} autoFocusTitle title="Check your email" />);
    (document.body as HTMLElement).focus();
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    rerender(<EmptyState icon="mail-check" headingLevel={2} autoFocusTitle title="Check your inbox" />);
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it("warns once without headingLevel, and once with announce", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<EmptyState icon="mail-check" autoFocusTitle title="Sent" />);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]![0])).toContain("headingLevel");
    cleanup();
    warn.mockClear();
    render(<EmptyState icon="mail-check" headingLevel={2} autoFocusTitle announce title="Sent" />);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]![0])).toContain("announce");
  });
});
