import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Input } from "./index";

afterEach(cleanup);
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const frame = (label: string) => screen.getByLabelText(label).closest("[data-size]")!;

describe("Input type=password size", () => {
  it("takes size as the other fields do: large matches a large text field", () => {
    inLocale(
      <>
        <Input label="Email" size="large" />
        <Input type="password" label="Password" autoComplete="current-password" size="large" />
      </>,
    );
    expect(frame("Password").getAttribute("data-size")).toBe("large");
    expect(frame("Password").className).toBe(frame("Email").className);
  });

  it("keeps medium by default", () => {
    inLocale(<Input type="password" label="Password" autoComplete="current-password" />);
    expect(frame("Password").getAttribute("data-size")).toBe("medium");
  });

  it("keeps the show/hide button and the typed value's text style at every size", () => {
    inLocale(<Input type="password" label="Password" autoComplete="current-password" size="small" />);
    expect(frame("Password").getAttribute("data-size")).toBe("small");
    expect(screen.getByRole("button", { name: /show password/i })).toBeTruthy();
    expect(screen.getByLabelText("Password").className).toContain("text-body");
  });
});
