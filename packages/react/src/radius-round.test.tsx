import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Avatar } from "./display/index";
import { Meter, ProgressBar } from "./feedback/index";
import { DesignSystemProvider } from "./provider";
import { Slider, Switch } from "./selection/index";

afterEach(cleanup);

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)];

describe("radius on round controls (group C)", () => {
  it("stay as designed under a provider default: only their own radius reshapes them", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "none" }}>
        <Switch>Online orders</Switch>
        <Slider label="Price" defaultValue={40} />
        <ProgressBar label="Importing" value={40} />
        <Avatar name="Ada Park" />
      </DesignSystemProvider>,
    );
    for (const name of ["switch-track", "switch-thumb", "slider-thumb", "progress-bar-track", "avatar"]) {
      expect(slot(name).className, name).toContain("rounded-ds-full");
      expect(slot(name).className, name).not.toContain("rounded-none");
    }
  });

  it("Switch: the track takes radius and the thumb sits one step in", () => {
    render(<DesignSystemProvider><Switch radius="large">Online orders</Switch></DesignSystemProvider>);
    expect(slot("switch-track").className).toContain("rounded-ds-large");
    expect(slot("switch-thumb").className).toContain("rounded-ds-medium");
    cleanup();
    render(<DesignSystemProvider><Switch radius="none">Online orders</Switch></DesignSystemProvider>);
    expect(slot("switch-thumb").className).toContain("rounded-none");
  });

  it("Slider: the thumb, rail and fill take radius", () => {
    render(<DesignSystemProvider><Slider label="Price" defaultValue={[20, 60]} radius="small" /></DesignSystemProvider>);
    for (const thumb of all("slider-thumb")) expect(thumb.className).toContain("rounded-ds-small");
    expect(slot("slider-rail").className).toContain("rounded-ds-small");
    expect(slot("slider-fill").className).toContain("rounded-ds-small");
  });

  it("ProgressBar: the track and the fill (or the sweep) take radius", () => {
    render(<DesignSystemProvider><ProgressBar label="Importing" value={40} radius="none" /></DesignSystemProvider>);
    expect(slot("progress-bar-track").className).toContain("rounded-none");
    expect(slot("progress-bar-fill").className).toContain("rounded-none");
    cleanup();
    render(<DesignSystemProvider><ProgressBar label="Importing" isIndeterminate radius="none" /></DesignSystemProvider>);
    expect(slot("progress-bar-sweep").className).toContain("rounded-none");
  });

  it("Meter: every segment takes radius", () => {
    render(<DesignSystemProvider><Meter label="Storage" value={3} maxValue={10} radius="full" /></DesignSystemProvider>);
    const segments = all("meter-segment");
    expect(segments.length).toBe(10);
    for (const segment of segments) {
      expect(segment.className).toContain("rounded-ds-full");
      expect(segment.className).not.toContain("rounded-ds-xsmall");
    }
  });

  it("Avatar: radius sets the corners over shape; shape keeps the fit and the icon", () => {
    render(<DesignSystemProvider><Avatar name="Acme" shape="square" radius="full" /></DesignSystemProvider>);
    expect(slot("avatar").className).toContain("rounded-ds-full");
    expect(slot("avatar").getAttribute("data-shape")).toBe("square");
  });
});
