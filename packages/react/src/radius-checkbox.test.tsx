import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DesignSystemProvider } from "./provider";
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from "./selection/index";

afterEach(cleanup);

const boxes = () => [...document.querySelectorAll<HTMLElement>('[data-slot="checkbox-box"]')];

describe("radius on Checkbox (group D)", () => {
  it("scales the box one step down and clamps full to large", () => {
    const expected = { none: "rounded-none", small: "rounded-[calc(var(--ds-radius-xsmall)/2)]", medium: "rounded-ds-xsmall", large: "rounded-ds-small", full: "rounded-ds-small" } as const;
    for (const [radius, className] of Object.entries(expected)) {
      render(<DesignSystemProvider><Checkbox radius={radius as keyof typeof expected}>Send notifications</Checkbox></DesignSystemProvider>);
      expect(boxes()[0]!.className, radius).toContain(className);
      expect(boxes()[0]!.className, radius).not.toContain("rounded-ds-full");
      cleanup();
    }
  });

  it("follows the provider default, and a group's radius reaches every box (a box's own wins)", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "large" }}>
        <Checkbox>Alone</Checkbox>
        <CheckboxGroup label="Topics" radius="none">
          <Checkbox value="a">A</Checkbox>
          <Checkbox value="b" radius="full">B</Checkbox>
        </CheckboxGroup>
      </DesignSystemProvider>,
    );
    const [alone, a, b] = boxes();
    expect(alone!.className).toContain("rounded-ds-small");
    expect(a!.className).toContain("rounded-none");
    expect(b!.className).toContain("rounded-ds-small");
  });

  it("leaves the design alone with no radius anywhere", () => {
    render(<DesignSystemProvider><Checkbox>Send notifications</Checkbox></DesignSystemProvider>);
    expect(boxes()[0]!.className).toContain("rounded-ds-xsmall");
  });

  it("Radio stays round under any provider radius", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "none" }}>
        <RadioGroup label="Plan"><Radio value="a">A</Radio></RadioGroup>
      </DesignSystemProvider>,
    );
    const dot = document.querySelector<HTMLElement>('[data-slot="radio-dot"]') ?? document.querySelector<HTMLElement>('[data-slot="radio"] span[aria-hidden]');
    expect(dot!.className).toContain("rounded-ds-full");
    expect(dot!.className).not.toContain("rounded-none");
  });
});
