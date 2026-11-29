import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Card } from "../display/index";
import { DesignSystemProvider } from "../provider";
import { Box, Stack } from "./index";

afterEach(cleanup);
const classes = (slot: string, index = 0) => document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)[index]!.className.split(/\s+/);

describe("responsive maxWidth", () => {
  it("takes a value per breakpoint, mobile-first", () => {
    render(<Box maxWidth={{ base: "small", md: "large" }}>Card</Box>);
    expect(classes("box")).toEqual(
      expect.arrayContaining(["w-full", "max-w-[var(--ds-width-small,24rem)]", "md:w-full", "md:max-w-[var(--ds-width-large,55rem)]"]),
    );
  });

  it("caps only from the breakpoint when there is no base", () => {
    render(<Box maxWidth={{ lg: "medium" }}>Card</Box>);
    expect(classes("box")).toEqual(["lg:w-full", "lg:max-w-[var(--ds-width-medium,35rem)]"]);
  });

  it("reaches Card, so a card narrows where its layout folds", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <Card maxWidth={{ base: "small", md: "large" }}>Sign in</Card>
      </DesignSystemProvider>,
    );
    expect(classes("card")).toEqual(expect.arrayContaining(["max-w-[var(--ds-width-small,24rem)]", "md:max-w-[var(--ds-width-large,55rem)]"]));
  });

  it("still takes a single value as before", () => {
    render(<Stack maxWidth="large">a</Stack>);
    expect(classes("stack")).toContain("max-w-[var(--ds-width-large,55rem)]");
    expect(classes("stack").some((name) => name.startsWith("md:"))).toBe(false);
  });
});

describe("responsive justify on vertical Stack", () => {
  it("tops on phones and centres from a breakpoint", () => {
    render(<Stack justify={{ base: "start", md: "center" }}>a</Stack>);
    expect(classes("stack")).toEqual(expect.arrayContaining(["justify-start", "md:justify-center"]));
  });

  it("still takes a single value", () => {
    render(<Stack justify="between">a</Stack>);
    expect(classes("stack")).toContain("justify-between");
  });
});
