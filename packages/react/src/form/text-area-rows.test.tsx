import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { TextArea } from "./index";
import { TEXTAREA_MAX_HEIGHT, TEXTAREA_MIN_HEIGHT } from "./text-area";

// jsdom has no layout: the line height is set on the element (20px, as body text) and the content height faked.
beforeEach(() => {
  const original = window.getComputedStyle;
  vi.spyOn(window, "getComputedStyle").mockImplementation((node, pseudo) => {
    const style = original(node, pseudo);
    if (node instanceof HTMLTextAreaElement) return { ...style, lineHeight: "20px", paddingTop: "0px", paddingBottom: "0px", borderTopWidth: "0px", borderBottomWidth: "0px" } as CSSStyleDeclaration;
    return style;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const grow = (area: HTMLTextAreaElement, contentHeight: number) => {
  Object.defineProperty(area, "scrollHeight", { configurable: true, get: () => contentHeight });
  fireEvent.change(area, { target: { value: "line\n".repeat(Math.ceil(contentHeight / 20)) } });
};

describe("TextArea minRows / maxRows", () => {
  it("minRows sets the least height in lines", () => {
    inLocale(<TextArea label="Terms" minRows={10} />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    grow(area, 40);
    expect(area.style.height).toBe("200px");
    expect(area.style.overflowY).toBe("hidden");
  });

  it("maxRows caps it in lines, then it scrolls", () => {
    inLocale(<TextArea label="Notes" minRows={2} maxRows={6} />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    grow(area, 900);
    expect(area.style.height).toBe("120px");
    expect(area.style.overflowY).toBe("auto");
  });

  it('maxRows="none" grows with the content and never scrolls inside', () => {
    inLocale(<TextArea label="Terms" minRows={10} maxRows="none" />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    grow(area, 4000);
    expect(area.style.height).toBe("4000px");
    expect(area.style.overflowY).toBe("hidden");
  });

  it("keeps the design's 72 / 240px without them", () => {
    inLocale(<TextArea label="Details" />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    grow(area, 10);
    expect(parseFloat(area.style.height)).toBe(TEXTAREA_MIN_HEIGHT - 16);
    grow(area, 900);
    expect(parseFloat(area.style.height)).toBe(TEXTAREA_MAX_HEIGHT - 16);
  });

  it("a minRows taller than the design maximum is not cut by it", () => {
    inLocale(<TextArea label="Terms" minRows={15} />);
    const area = screen.getByRole("textbox") as HTMLTextAreaElement;
    grow(area, 40);
    expect(area.style.height).toBe("300px");
  });
});
