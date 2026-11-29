import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Card } from "../display/index";
import { DesignSystemProvider } from "../provider";
import { Box, Grid, Split, SplitPane, Stack } from "./index";

afterEach(cleanup);
const classes = (slot: string, index = 0) => document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)[index]!.className.split(/\s+/);

describe("minHeight from the height scale", () => {
  it("sets the minimum with its fallback value on Box, Stack (both directions), SplitPane and Grid", () => {
    render(
      <>
        <Box minHeight="small">a</Box>
        <Stack minHeight="medium">b</Stack>
        <Stack direction="horizontal" minHeight="large">c</Stack>
        <Split>
          <SplitPane minHeight="medium">d</SplitPane>
        </Split>
        <Grid minHeight="small" columns={2}>e</Grid>
      </>,
    );
    expect(classes("box")).toContain("min-h-[var(--ds-height-small,20rem)]");
    expect(classes("stack")).toContain("min-h-[var(--ds-height-medium,30rem)]");
    expect(classes("inline")).toContain("min-h-[var(--ds-height-large,40rem)]");
    expect(classes("split-pane")).toContain("min-h-[var(--ds-height-medium,30rem)]");
    expect(classes("grid")).toContain("min-h-[var(--ds-height-small,20rem)]");
  });

  it("keeps Stack minHeight=viewport as before, without a scale class", () => {
    render(<Stack minHeight="viewport">a</Stack>);
    expect(classes("stack")).toContain("min-h-svh");
    expect(classes("stack").some((name) => name.includes("--ds-height-"))).toBe(false);
  });
});

describe("Card maxWidth and minHeight", () => {
  it("takes both scales, as Box does", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <Card maxWidth="large" minHeight="medium">Sign in</Card>
      </DesignSystemProvider>,
    );
    expect(classes("card")).toEqual(expect.arrayContaining(["w-full", "max-w-[var(--ds-width-large,55rem)]", "min-h-[var(--ds-height-medium,30rem)]"]));
  });

  it("adds neither without them", () => {
    render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <Card>Plain</Card>
      </DesignSystemProvider>,
    );
    expect(classes("card").filter((name) => /^(max-w|min-h|w-full)/.test(name))).toEqual([]);
  });
});
