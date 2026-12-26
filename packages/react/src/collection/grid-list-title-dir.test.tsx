import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { GridList, GridListItem } from "./index";

beforeAll(() => {
  // jsdom lacks CSS.escape, which React Aria's collections use to find rows.
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

describe("GridListItem titleDir", () => {
  it("gives the title its own direction on a right-to-left page; the name stays the plain text", () => {
    render(
      <DesignSystemProvider locale="ar" navigate={vi.fn()}>
        <GridList aria-label="Conversations">
          <GridListItem id="a" title="+1 555 010 0199" titleDir="ltr" />
          <GridListItem id="b" title="Ada Lovelace" />
        </GridList>
      </DesignSystemProvider>,
    );
    const [number, name] = document.querySelectorAll<HTMLElement>("[data-slot='list-item-title']");
    expect(number!.getAttribute("dir")).toBe("ltr");
    expect(number!.textContent).toBe("+1 555 010 0199");
    // Without it the markup is as before.
    expect(name!.hasAttribute("dir")).toBe(false);
    expect(screen.getAllByRole("row")).toHaveLength(2);
  });
});
