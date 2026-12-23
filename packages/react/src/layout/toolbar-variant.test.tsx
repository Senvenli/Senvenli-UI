import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Toolbar } from "./index";

afterEach(cleanup);
const SURFACE = ["bg-ds-surface-raised", "shadow-ds-raised", "px-ds-150", "py-ds-100"];
const classes = () => screen.getByRole("toolbar").className.split(" ");
const show = (props: { variant?: "flat" | "raised"; labels?: "inline" | "above" }) =>
  render(<DesignSystemProvider locale="en"><Toolbar aria-label="Tools" {...props}><button type="button">Export</button></Toolbar></DesignSystemProvider>);

it.each(["inline", "above"] as const)("flat by default with labels %s: no surface, shadow or padding", (labels) => {
  show({ labels });
  for (const name of SURFACE) expect(classes()).not.toContain(name);
});

it("raised: a surface with a shadow and padding", () => {
  show({ variant: "raised" });
  for (const name of SURFACE) expect(classes()).toContain(name);
});
