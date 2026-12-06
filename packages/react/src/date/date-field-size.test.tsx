import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { CalendarDate } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DateField, DatePicker, TimeField } from "./index";

afterEach(cleanup);

const inProvider = (ui: React.ReactElement, size?: "small" | "medium" | "large") =>
  render(
    <DesignSystemProvider locale="en-US" navigate={vi.fn()} defaults={size ? { size } : undefined}>
      {ui}
    </DesignSystemProvider>,
  );
const frames = () => [...document.querySelectorAll<HTMLElement>("[data-slot='input-group']")];

describe("date and time fields take the field size", () => {
  it("medium (36px) by default, like the other fields", () => {
    inProvider(<DateField label="Start" />);
    expect(frames()[0]!.dataset.size).toBe("medium");
    expect(frames()[0]!.className).toContain("min-h-ds-control");
  });

  it("size reaches the frame of DateField, TimeField, DatePicker (day and month) and the range picker", () => {
    inProvider(
      <>
        <DateField label="Start" size="small" />
        <TimeField label="At" size="large" />
        <DatePicker label="Day" size="small" />
        <DatePicker label="Month" granularity="month" size="large" defaultValue={new CalendarDate(2026, 3, 1)} />
        <DatePicker label="Period" selectionMode="range" size="large" />
      </>,
    );
    expect(frames().map((frame) => frame.dataset.size)).toEqual(["small", "large", "small", "large", "large"]);
    expect(frames()[0]!.className).toContain("min-h-ds-control-compact");
    expect(frames()[1]!.className).toContain("min-h-ds-control-large");
  });

  it("the provider's size is the default; a field's own size wins", () => {
    inProvider(
      <>
        <DatePicker label="Day" />
        <DatePicker label="Other day" size="medium" />
      </>,
      "large",
    );
    expect(frames().map((frame) => frame.dataset.size)).toEqual(["large", "medium"]);
  });

  it("large fields type in the larger text; size never reaches the DOM as an attribute", () => {
    inProvider(<DatePicker label="Day" size="large" />);
    const input = document.querySelector("[data-slot='date-input']")!;
    expect(input.className).toContain("in-data-[size=large]:text-body-large");
    expect(document.querySelector("[size]")).toBeNull();
  });
});
