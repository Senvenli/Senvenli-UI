import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { CalendarDate, CalendarDateTime } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DS_STRINGS } from "../i18n";
import { DatePicker } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function inLocale(ui: React.ReactElement, locale = "en-GB") {
  return render(<DesignSystemProvider locale={locale} navigate={vi.fn()}>{ui}</DesignSystemProvider>);
}
const types = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>("[data-type]")).map((s) => s.getAttribute("data-type"));
const open = (name: RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
  return screen.getByRole("dialog");
};
const key = (target: Element, key: string) => act(() => {
  fireEvent.keyDown(target, { key });
  fireEvent.keyUp(target, { key });
});

describe("DatePicker granularity=\"hour\"", () => {
  it("the field types the date, then hours and minutes", () => {
    const { container } = inLocale(<DatePicker label="Pickup" granularity="hour" defaultValue={new CalendarDateTime(2026, 12, 1, 9, 30)} />);
    const picker = container.querySelector("[data-slot='date-picker']")!;
    expect(picker.getAttribute("data-granularity")).toBe("hour");
    expect(types(picker)).toEqual(expect.arrayContaining(["day", "month", "year", "hour", "minute"]));
    expect(types(picker)).not.toContain("second");
  });

  it("the popover has a time field under the calendar; a picked day keeps it open and the time", () => {
    const onChange = vi.fn();
    inLocale(<DatePicker label="Pickup" granularity="hour" defaultValue={new CalendarDateTime(2026, 12, 1, 9, 30)} onChange={onChange} />);
    const dialog = open(/Pickup/);
    const time = within(dialog).getByRole("group", { name: DS_STRINGS.time.en });
    expect(time.closest("[data-slot='date-picker-time']")).toBeTruthy();
    fireEvent.click(within(dialog).getAllByRole("button", { name: /December 3, 2026|3 December 2026/ })[0]!);
    expect(screen.queryByRole("dialog")).toBeTruthy();
    const value = onChange.mock.calls.at(-1)![0] as CalendarDateTime;
    expect(value.toString()).toBe("2026-12-03T09:30:00");
  });

  it("the time field sets the time on the picked day", () => {
    const onChange = vi.fn();
    inLocale(<DatePicker label="Pickup" granularity="hour" defaultValue={new CalendarDateTime(2026, 12, 1, 9, 30)} onChange={onChange} />);
    const dialog = open(/Pickup/);
    const hour = within(dialog).getByRole("group", { name: DS_STRINGS.time.en }).querySelector<HTMLElement>("[data-type='hour']")!;
    act(() => hour.focus());
    key(hour, "ArrowUp");
    expect((onChange.mock.calls.at(-1)![0] as CalendarDateTime).toString()).toBe("2026-12-01T10:30:00");
  });

  it("minuteStep steps the minutes with the arrow keys", () => {
    const onChange = vi.fn();
    const { container } = inLocale(
      <DatePicker label="Pickup" granularity="hour" minuteStep={15} defaultValue={new CalendarDateTime(2026, 12, 1, 9, 0)} onChange={onChange} />,
    );
    const minute = container.querySelector<HTMLElement>("[data-slot='date-picker'] [data-type='minute']")!;
    act(() => minute.focus());
    key(minute, "ArrowUp");
    expect((onChange.mock.calls.at(-1)![0] as CalendarDateTime).minute).toBe(15);
  });

  it("hourCycle sets the clock: 24-hour in en-US has no AM/PM", () => {
    const { container } = inLocale(
      <DatePicker label="Pickup" granularity="hour" hourCycle={24} defaultValue={new CalendarDateTime(2026, 12, 1, 15, 0)} />,
      "en-US",
    );
    expect(types(container)).not.toContain("dayPeriod");
    const { container: twelve } = inLocale(<DatePicker label="Return" granularity="hour" defaultValue={new CalendarDateTime(2026, 12, 1, 15, 0)} />, "en-US");
    expect(types(twelve)).toContain("dayPeriod");
  });

  it("an unavailable day is checked by its date, whatever the time", () => {
    const isDateUnavailable = vi.fn((date: CalendarDate) => date.day === 25);
    inLocale(<DatePicker label="Pickup" granularity="hour" isDateUnavailable={isDateUnavailable} defaultValue={new CalendarDateTime(2026, 12, 1, 9, 0)} />);
    open(/Pickup/);
    expect(isDateUnavailable).toHaveBeenCalled();
    for (const [date] of isDateUnavailable.mock.calls) expect(date).toBeInstanceOf(CalendarDate);
  });

  it("the day picker is unchanged: a date, no time, and it closes on a pick", () => {
    const onChange = vi.fn();
    const { container } = inLocale(<DatePicker label="Due" defaultValue={new CalendarDate(2026, 12, 1)} onChange={onChange} />);
    expect(types(container)).not.toContain("hour");
    const dialog = open(/Due/);
    expect(dialog.querySelector("[data-slot='date-picker-time']")).toBeNull();
    fireEvent.click(within(dialog).getAllByRole("button", { name: /December 3, 2026|3 December 2026/ })[0]!);
    expect(onChange.mock.calls.at(-1)![0]).toEqual(new CalendarDate(2026, 12, 3));
  });
});

describe("DatePicker selectionMode=\"range\" granularity=\"hour\": minuteStep and hourCycle", () => {
  it("reach both halves and the times under the calendar", () => {
    const onChange = vi.fn();
    const { container } = inLocale(
      <DatePicker
        selectionMode="range"
        label="Rental"
        granularity="hour"
        hourCycle={24}
        minuteStep={30}
        defaultValue={{ start: new CalendarDateTime(2026, 12, 1, 9, 0), end: new CalendarDateTime(2026, 12, 4, 18, 0) }}
        onChange={onChange}
      />,
      "en-US",
    );
    expect(types(container)).not.toContain("dayPeriod");
    const minute = container.querySelector<HTMLElement>("[data-slot='date-range-start'] [data-type='minute']")!;
    act(() => minute.focus());
    key(minute, "ArrowUp");
    expect(onChange.mock.calls.at(-1)![0].start.minute).toBe(30);
    const dialog = open(/Rental/);
    expect(types(within(dialog).getByRole("group", { name: DS_STRINGS.rangeStartTime.en }))).not.toContain("dayPeriod");
  });
});
