import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Banner, type BannerTone } from "./index";

/**
 * `live`: a banner that stands on every page announced itself again on every page load, since its role came
 * from its tone alone.
 */

afterEach(cleanup);
const TONES: BannerTone[] = ["information", "success", "warning", "danger"];
const show = (ui: React.ReactElement) => render(<DesignSystemProvider>{ui}</DesignSystemProvider>);
const banner = () => document.querySelector("[data-slot='banner']")!;

describe("Banner live", () => {
  it.each(TONES)("%s without `live`: the role of its tone, as before", (tone) => {
    show(<Banner tone={tone} title="Payment failed" />);
    expect(banner().getAttribute("role")).toBe(tone === "danger" ? "alert" : "status");
  });

  it.each(TONES)("%s: `live` decides, whatever the tone", (tone) => {
    const { rerender } = show(<Banner tone={tone} live="assertive" title="Payment failed" />);
    expect(banner().getAttribute("role")).toBe("alert");
    rerender(<DesignSystemProvider><Banner tone={tone} live="polite" title="Payment failed" /></DesignSystemProvider>);
    expect(banner().getAttribute("role")).toBe("status");
  });

  it("off: no live role, and the text and the close button are still there", () => {
    show(<Banner tone="danger" live="off" title="Payment failed" onDismiss={() => {}} dismissLabel="Close the payment notice">Update your card.</Banner>);
    expect(banner().hasAttribute("role")).toBe(false);
    expect(banner().hasAttribute("aria-live")).toBe(false);
    expect(banner().textContent).toContain("Payment failed");
    expect(banner().textContent).toContain("Update your card.");
    expect(screen.getByRole("button", { name: "Close the payment notice" })).toBeTruthy();
  });

  it("off inside the app's own live region: one region, not two", () => {
    show(<div role="status"><Banner live="off" title="Saved" /></div>);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
