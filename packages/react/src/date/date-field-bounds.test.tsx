import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { CalendarDate, CalendarDateTime, Time, parseZonedDateTime } from "@internationalized/date";
import { DateField as AriaDateField, DateInput, DateSegment, FieldError, I18nProvider } from "react-aria-components";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Form } from "../form/index";
import { DS_STRINGS, registerDsStrings } from "../i18n";
import { DesignSystemProvider } from "../provider";
import { timeBoundsErrors } from "./bounds";
import { DateField, TimeField } from "./index";

/**
 * DateField and TimeField word their bounds in the provider's locale, as DatePicker does: React Aria took the
 * browser's language, so an English app in a German browser said "Der Wert muss 1.3.2026 oder später sein."
 */

/** The browser's language, as React Aria reads it: German throughout, never the app's. */
beforeEach(() => void vi.spyOn(window.navigator, "language", "get").mockReturnValue("de-DE"));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const show = (ui: React.ReactElement, locale = "en-GB") => render(<DesignSystemProvider locale={locale} navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const error = () => document.querySelector("[data-slot='field-error']")?.textContent?.replace(/\u202f/g, " ") ?? null;
const MIN = new CalendarDate(2026, 3, 1);
const MAX = new CalendarDate(2026, 8, 31);
const GERMAN = /Wert/;

describe("DateField bounds follow the provider locale", () => {
  it("React Aria alone follows the browser (what this replaces)", () => {
    render(
      <I18nProvider locale="en-GB">
        <AriaDateField validationBehavior="aria" minValue={MIN} defaultValue={new CalendarDate(2026, 1, 14)} aria-label="Date">
          <DateInput>{(segment) => <DateSegment segment={segment} />}</DateInput>
          <FieldError data-slot="field-error" />
        </AriaDateField>
      </I18nProvider>,
    );
    expect(error()).toMatch(GERMAN);
  });

  it("the minimum and the maximum, with the day in the app's order", () => {
    show(<DateField label="Date" minValue={MIN} defaultValue={new CalendarDate(2026, 1, 14)} />);
    expect(error()).toBe("Value must be 01/03/2026 or later.");
    cleanup();
    show(<DateField label="Date" maxValue={MAX} defaultValue={new CalendarDate(2026, 9, 14)} />, "en-US");
    expect(error()).toBe("Value must be 8/31/2026 or earlier.");
  });

  it("in range: no message", () => {
    show(<DateField label="Date" minValue={MIN} maxValue={MAX} defaultValue={MIN} />);
    expect(error()).toBeNull();
  });

  it("typing past the minimum says it, on the segments too", () => {
    show(<DateField label="Date" minValue={MIN} defaultValue={MIN} />);
    const month = screen.getAllByRole("spinbutton")[1]!;
    act(() => month.focus());
    fireEvent.keyDown(month, { key: "ArrowDown" });
    fireEvent.keyUp(month, { key: "ArrowDown" });
    expect(error()).toBe("Value must be 01/03/2026 or later.");
    expect(month.getAttribute("aria-invalid")).toBe("true");
  });

  it("the field's own validate still wins", () => {
    show(
      <Form onSubmit={(event) => event.preventDefault()}>
        <DateField label="Date" minValue={MIN} defaultValue={new CalendarDate(2026, 1, 14)} validate={() => "My own message"} />
        <button type="submit">Send</button>
      </Form>,
    );
    expect(error()).toBe("Value must be 01/03/2026 or later.");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(error()).toBe("My own message");
  });

  it("a month names the month, and a minimum later in it lets the month through", () => {
    const min = new CalendarDate(2026, 3, 15);
    show(<DateField label="Month" granularity="month" minValue={min} defaultValue={new CalendarDate(2026, 1, 1)} />);
    expect(error()).toBe("Value must be March 2026 or later.");
    cleanup();
    show(<DateField label="Month" granularity="month" minValue={min} defaultValue={new CalendarDate(2026, 3, 1)} />);
    expect(error()).toBeNull();
  });

  it("a day of every year leaves out the hidden year", () => {
    show(<DateField label="Day" hideYear minValue={new CalendarDate(2000, 3, 1)} defaultValue={new CalendarDate(2000, 1, 14)} />, "en-US");
    expect(error()).toBe("Value must be March 1 or later.");
  });

  it("a locale without registered words keeps React Aria's text", () => {
    show(<DateField label="Date" minValue={MIN} defaultValue={new CalendarDate(2026, 1, 14)} />, "de-DE");
    expect(error()).toMatch(GERMAN);
  });
});

describe("TimeField bounds follow the provider locale", () => {
  it("the minimum and the maximum, in the app's clock", () => {
    show(<TimeField label="Time" minValue={new Time(9)} defaultValue={new Time(7, 30)} />);
    expect(error()).toBe("Value must be 9:00 or later.");
    cleanup();
    show(<TimeField label="Time" maxValue={new Time(17, 30)} defaultValue={new Time(19)} />, "en-US");
    expect(error()).toBe("Value must be 5:30 PM or earlier.");
  });

  it("`hourCycle` writes the bound as the field is typed", () => {
    show(<TimeField label="Time" hourCycle={24} maxValue={new Time(17, 30)} defaultValue={new Time(19)} />, "en-US");
    expect(error()).toBe("Value must be 17:30 or earlier.");
  });

  it("a time on a day is judged against a plain bound", () => {
    show(<TimeField label="Time" minValue={new Time(9)} defaultValue={parseZonedDateTime("2026-03-18T07:30[Europe/Lisbon]")} />);
    expect(error()).toBe("Value must be 9:00 or later.");
    cleanup();
    show(<TimeField label="Time" minValue={new Time(9)} defaultValue={parseZonedDateTime("2026-03-18T09:00[Europe/Lisbon]")} />);
    expect(error()).toBeNull();
  });

  it("the field's own validate still wins, and the segments say the field is invalid", () => {
    show(
      <Form onSubmit={(event) => event.preventDefault()}>
        <TimeField label="Time" minValue={new Time(9)} defaultValue={new Time(7)} validate={() => "My own message"} />
        <button type="submit">Send</button>
      </Form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(error()).toBe("My own message");
    expect(within(screen.getByRole("group")).getAllByRole("spinbutton")[0]!.getAttribute("aria-invalid")).toBe("true");
  });

  it("a bound with a day against a time without one is left to React Aria", () => {
    expect(timeBoundsErrors(new Time(7), { minValue: new CalendarDateTime(2026, 3, 18, 9) }, "en")).toBeNull();
  });
});

// Last: a registration lasts for the whole file.
describe("words an app registers", () => {
  beforeAll(() => {
    registerDsStrings("fr", { dateMin: "La valeur doit correspondre au {date} ou plus tard." });
    registerDsStrings("it", { dateMin: "Dal {date}.", timeMin: "Dalle {time} in poi.", timeMax: "Entro le {time}." });
  });

  it("DateField takes the registered sentence", () => {
    show(<DateField label="Date" minValue={MIN} defaultValue={new CalendarDate(2026, 1, 14)} />, "fr-FR");
    expect(error()).toBe("La valeur doit correspondre au 01/03/2026 ou plus tard.");
  });

  it("TimeField takes the time sentences, and never puts a time in a date's or in English", () => {
    show(<TimeField label="Time" minValue={new Time(9)} defaultValue={new Time(7)} />, "it-IT");
    expect(error()).toBe("Dalle 9:00 in poi.");
    cleanup();
    show(<TimeField label="Time" minValue={new Time(9)} defaultValue={new Time(7)} />, "fr-FR");
    expect(error()).toMatch(GERMAN);
  });

  it("English has both time sentences, each with one {time}", () => {
    for (const key of ["timeMin", "timeMax"] as const) expect(DS_STRINGS[key].en.split("{time}"), key).toHaveLength(2);
  });
});
