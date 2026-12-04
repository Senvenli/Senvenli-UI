import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SegmentedControl, Tabs } from "./navigation/index";
import { DesignSystemProvider } from "./provider";

afterEach(cleanup);

const ITEMS = [
  { id: "a", label: "Overview", panel: "Overview panel" },
  { id: "b", label: "Activity", panel: "Activity panel" },
];
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)];

describe("radius on Tabs and SegmentedControl (group E)", () => {
  it("boxed tabs: the tab and its sliding fill take radius", () => {
    render(<DesignSystemProvider><Tabs aria-label="Sections" variant="pills" items={ITEMS} radius="full" /></DesignSystemProvider>);
    for (const tab of all("tab")) expect(tab.className).toContain("rounded-ds-full");
    for (const indicator of all("tab-indicator")) expect(indicator.className).toContain("rounded-ds-full");
  });

  it("follows the provider default; underline tabs keep their line", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "none" }}>
        <Tabs aria-label="Sections" variant="outline" items={ITEMS} />
      </DesignSystemProvider>,
    );
    for (const tab of all("tab")) expect(tab.className).toContain("rounded-none");
    cleanup();
    render(<DesignSystemProvider><Tabs aria-label="Sections" items={ITEMS} radius="full" /></DesignSystemProvider>);
    for (const indicator of all("tab-indicator")) expect(indicator.className).not.toContain("rounded-ds-full");
  });

  it("SegmentedControl: the track takes radius and the segments stay concentric", () => {
    render(
      <DesignSystemProvider>
        <SegmentedControl label="Period" items={[{ id: "d", label: "Day" }, { id: "w", label: "Week" }]} radius="full" />
      </DesignSystemProvider>,
    );
    const track = document.querySelector<HTMLElement>('[data-slot="segmented-control"]')!;
    expect(track.className).toContain("rounded-ds-full");
    expect(track.className).toContain("[--ds-segment-track-radius:9999px]");
    for (const segment of all("segment")) expect(segment.className).toContain("var(--ds-segment-track-radius");
  });
});
