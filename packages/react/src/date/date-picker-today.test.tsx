import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { CalendarDateTime, getLocalTimeZone, toCalendarDate, today } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DS_STRINGS } from "../i18n";
import { DatePicker } from "./index";

afterEach(cleanup);

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en-GB">{ui}</DesignSystemProvider>);
const openPicker = () => {
  fireEvent.click(screen.getByRole("button", { name: /Meeting/ }));
  return screen.getByRole("dialog");
};
const todayButton = (dialog: HTMLElement) => within(dialog).getByRole("button", { name: DS_STRINGS.today.en }) as HTMLButtonElement;
const now = () => today(getLocalTimeZone());

describe("DatePicker: Today", () => {
  it("with a time: keeps the time, stays open and gives a date with a time", () => {
    const onChange = vi.fn();
    show(<DatePicker label="Meeting" granularity="hour" defaultValue={new CalendarDateTime(2020, 1, 2, 9, 30)} onChange={onChange} />);
    const dialog = openPicker();
    fireEvent.click(todayButton(dialog));
    const value = onChange.mock.calls.at(-1)![0] as CalendarDateTime;
    expect([value.hour, value.minute]).toEqual([9, 30]);
    expect(toCalendarDate(value).compare(now())).toBe(0);
    expect(screen.queryByRole("dialog")).toBeTruthy();
  });

  it("with a time and no value yet: chooses today in the calendar, and the time completes the value", () => {
    const onChange = vi.fn();
    show(<DatePicker label="Meeting" granularity="hour" onChange={onChange} />);
    const dialog = openPicker();
    fireEvent.click(todayButton(dialog));
    expect(dialog.querySelectorAll("[role='gridcell'][aria-selected='true']")).toHaveLength(1);
    expect(onChange).not.toHaveBeenCalled();
    for (const part of ["hour", "minute"]) {
      const segment = dialog.querySelector(`[data-slot='date-picker-time'] [data-type='${part}']`)!;
      fireEvent.focus(segment);
      fireEvent.keyDown(segment, { key: "ArrowUp" });
    }
    const value = onChange.mock.calls.at(-1)![0] as CalendarDateTime;
    expect("hour" in value).toBe(true);
    expect(toCalendarDate(value).compare(now())).toBe(0);
  });

  it("a day only: picks today and closes, as before", () => {
    const onChange = vi.fn();
    show(<DatePicker label="Meeting" onChange={onChange} />);
    fireEvent.click(todayButton(openPicker()));
    expect(onChange.mock.calls.at(-1)![0].compare(now())).toBe(0);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is off when today is out of bounds or unavailable", () => {
    const cases: React.ComponentProps<typeof DatePicker>[] = [
      { label: "Meeting", minValue: now().add({ days: 1 }) },
      { label: "Meeting", maxValue: now().subtract({ days: 1 }) },
      { label: "Meeting", isDateUnavailable: (date) => date.compare(now()) === 0 },
    ];
    for (const props of cases) {
      show(<DatePicker {...props} />);
      expect(todayButton(openPicker()).disabled).toBe(true);
      cleanup();
    }
    show(<DatePicker label="Meeting" minValue={now()} maxValue={now()} />);
    expect(todayButton(openPicker()).disabled).toBe(false);
  });
});
