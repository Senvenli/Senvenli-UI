import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Image } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);

/** A picture the browser has already finished: loaded (with pixels) or failed (none), before React attached. */
function finished(naturalWidth: number) {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockReturnValue("https://example.test/photo.webp");
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(naturalWidth);
}

describe("Image fallback after server rendering", () => {
  it("shows the icon fallback for a picture that failed before hydration (its error event already passed)", () => {
    finished(0);
    inLocale(<Image src="/missing.webp" alt="The product photo" ratio="4/3" />);
    const named = screen.getByRole("img", { name: "The product photo" });
    expect(named.tagName).not.toBe("IMG");
    expect(document.querySelector("[data-slot='image']")!.getAttribute("data-failed")).toBe("true");
  });

  it("keeps a picture that loaded before hydration", () => {
    finished(640);
    inLocale(<Image src="/photo.webp" alt="The product photo" ratio="4/3" />);
    expect(screen.getByRole("img", { name: "The product photo" }).tagName).toBe("IMG");
  });

  it("never shows the browser's alt text over the tile while it waits", () => {
    inLocale(<Image src="/photo.webp" alt="The product photo" ratio="4/3" />);
    expect(screen.getByRole("img", { name: "The product photo" }).className).toContain("text-transparent");
  });
});
