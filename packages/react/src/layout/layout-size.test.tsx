import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Box, Grid, Split, SplitPane, Stack } from "./index";

afterEach(cleanup);
const classes = (slot: string, index = 0) => document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)[index]!.className.split(/\s+/);

describe("maxWidth", () => {
  it("caps at the measure with a fallback value, and fills up to it", () => {
    render(<Box maxWidth="small">Form</Box>);
    expect(classes("box")).toEqual(expect.arrayContaining(["w-full", "max-w-[var(--ds-width-small,24rem)]"]));
  });

  it("reaches Stack (both directions), SplitPane and Grid", () => {
    render(
      <>
        <Stack maxWidth="large">a</Stack>
        <Stack direction="horizontal" maxWidth="medium">b</Stack>
        <Split>
          <SplitPane maxWidth="xlarge">c</SplitPane>
        </Split>
        <Grid maxWidth="small" columns={2}>d</Grid>
      </>,
    );
    expect(classes("stack")).toContain("max-w-[var(--ds-width-large,55rem)]");
    expect(classes("inline")).toContain("max-w-[var(--ds-width-medium,35rem)]");
    expect(classes("split-pane")).toContain("max-w-[var(--ds-width-xlarge,75rem)]");
    expect(classes("grid")).toContain("max-w-[var(--ds-width-small,24rem)]");
  });

  it("does not centre itself: no auto margins", () => {
    render(<Box maxWidth="large">Card</Box>);
    expect(classes("box").some((name) => name.startsWith("mx-"))).toBe(false);
  });
});

describe("a viewport-tall column with a growing middle", () => {
  it("minHeight=viewport is the small viewport height; the middle grows and centres with justify", () => {
    render(
      <Stack minHeight="viewport">
        <Box>Header</Box>
        <Stack grow align="center" justify="center">
          <Box maxWidth="large">Card</Box>
        </Stack>
        <Box>Footer</Box>
      </Stack>,
    );
    expect(classes("stack", 0)).toContain("min-h-svh");
    expect(classes("stack", 1)).toEqual(expect.arrayContaining(["flex-1", "min-h-0", "min-w-0", "items-center", "justify-center"]));
  });

  it("grow reaches Box and SplitPane", () => {
    render(
      <>
        <Box grow>a</Box>
        <Split>
          <SplitPane grow>b</SplitPane>
        </Split>
      </>,
    );
    expect(classes("box")).toContain("flex-1");
    expect(classes("split-pane")).toContain("flex-1");
  });

  it("adds nothing when the props are left out", () => {
    render(<Stack>plain</Stack>);
    expect(classes("stack").filter((name) => /^(min-h|flex-1|max-w|w-full|justify)/.test(name))).toEqual([]);
  });
});
