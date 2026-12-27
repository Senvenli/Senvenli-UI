import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { TextArea } from "./index";

// A browser draws a textarea two rows high by itself, and its scrollHeight is never less than that: a one-line field
// needs `rows={1}`. jsdom has no layout, so the height itself is checked in site/lab/small-parts.spec.ts.
afterEach(cleanup);
const area = (minRows?: number) => {
  render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <TextArea label="Reply" minRows={minRows} />
    </DesignSystemProvider>,
  );
  return screen.getByRole("textbox") as HTMLTextAreaElement;
};

describe("TextArea minRows={1}", () => {
  it("is one row high for the browser too", () => {
    expect(area(1).getAttribute("rows")).toBe("1");
  });

  it("two rows or more, and no minRows, leave the attribute out as before", () => {
    for (const minRows of [undefined, 2, 10]) {
      expect(area(minRows).hasAttribute("rows")).toBe(false);
      cleanup();
    }
  });
});
