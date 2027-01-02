import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { CalendarDate, CalendarDateTime } from "@internationalized/date";
import { afterEach, describe, expect, it } from "vitest";

import { registerLocalWords } from "../intl-locale";
import { DesignSystemProvider } from "../provider";
import { Calendar, DatePicker } from "./index";

afterEach(() => {
  cleanup();
  registerLocalWords(null);
});

const WORDS: Record<string, string> = { Mon: "hën", M: "h", "/": ".", AM: "p.d.", PM: "m.d.", February: "shkurt" };
const appWords = (_: string, text: string) => WORDS[text] ?? text.replace("February", "shkurt");
const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en-US">{ui}</DesignSystemProvider>).container;
const parts = (root: Element) => [...root.querySelectorAll("[data-slot='date-segment']")];
const textOf = (root: Element) => parts(root).map((part) => part.textContent).join("");
const headings = (root: Element) => [...root.querySelectorAll("[data-slot='calendar-weekday']")].map((cell) => cell.textContent);

describe("the app's words in the calendar's headings and a date field's parts", () => {
  it("names the weekdays", () => {
    const plain = headings(show(<Calendar aria-label="Date" defaultValue={new CalendarDate(2027, 2, 12)} />));
    cleanup();
    registerLocalWords(appWords);
    const local = headings(show(<Calendar aria-label="Date" defaultValue={new CalendarDate(2027, 2, 12)} />));
    expect(local).toEqual(plain.map((day) => WORDS[day!] ?? day));
    expect(local).not.toEqual(plain);
  });

  it("writes the separators, the day period and the spoken month", () => {
    registerLocalWords(appWords);
    const root = show(<DatePicker label="Start" granularity="minute" defaultValue={new CalendarDateTime(2027, 2, 12, 14, 5)} />);
    expect(textOf(root)).toContain("2.12.2027");
    expect(textOf(root)).toContain("m.d.");
    expect(screen.getAllByRole("spinbutton")[0]!.getAttribute("aria-valuetext")).toContain("shkurt");
  });

  it("changes nothing without a hook, and leaves the placeholders alone with one", () => {
    const filled = show(<DatePicker label="Start" defaultValue={new CalendarDate(2027, 2, 12)} />);
    expect(textOf(filled)).toContain("2/12/2027");
    cleanup();
    const plain = parts(show(<DatePicker label="Start" />)).filter((part) => part.hasAttribute("data-placeholder")).map((part) => part.textContent);
    cleanup();
    registerLocalWords((_, text) => (/[a-z]/i.test(text) ? "changed" : text));
    expect(parts(show(<DatePicker label="Start" />)).filter((part) => part.hasAttribute("data-placeholder")).map((part) => part.textContent)).toEqual(plain);
  });
});
