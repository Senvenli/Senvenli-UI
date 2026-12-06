import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { CalendarDate } from "@internationalized/date";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Form } from "../form/index";
import { DS_STRINGS, requiredLabel } from "../i18n";
import { MonthPicker } from "./index";

// MonthPicker: the month shown by its name on a button (nothing typed) that opens the same month grid as
// DatePicker granularity="month"; size and field variant as the other fields.

afterEach(cleanup);

function inLocale(ui: React.ReactElement, locale = "en-GB", defaults?: React.ComponentProps<typeof DesignSystemProvider>["defaults"]) {
  return render(
    <DesignSystemProvider locale={locale} navigate={vi.fn()} defaults={defaults}>
      {ui}
    </DesignSystemProvider>,
  );
}

const trigger = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-slot='month-picker-trigger']")!;
const nameOf = (element: HTMLElement) =>
  (element.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ");

describe("MonthPicker", () => {
  it("shows the month by its Intl name; the button is named by the label and the month; nothing is typed", () => {
    const { container } = inLocale(<MonthPicker label="Report month" defaultValue={new CalendarDate(2026, 11, 1)} />);
    expect(container.querySelector("[data-slot='month-picker-value']")!.textContent).toBe("November 2026");
    expect(nameOf(trigger(container))).toBe("Report month November 2026");
    expect(container.querySelector("[role='spinbutton']")).toBeNull();
    expect(screen.getByRole("button", { name: /Report month/ })).toBe(trigger(container));
  });

  it("writes the name in the provider locale", () => {
    const { container } = inLocale(<MonthPicker label="Rapor ayı" defaultValue={new CalendarDate(2026, 11, 1)} />, "tr-TR");
    expect(container.querySelector("[data-slot='month-picker-value']")!.textContent).toBe("Kasım 2026");
  });

  it("empty: the placeholder, muted; the app's placeholder when given", () => {
    const { container, rerender } = inLocale(<MonthPicker label="Report month" />);
    const value = () => container.querySelector("[data-slot='month-picker-value']")!;
    expect(value().textContent).toBe(DS_STRINGS.selectPlaceholder.en);
    expect(value().hasAttribute("data-placeholder")).toBe(true);
    rerender(
      <DesignSystemProvider locale="en-GB" navigate={vi.fn()}>
        <MonthPicker label="Report month" placeholder="Any month" />
      </DesignSystemProvider>,
    );
    expect(value().textContent).toBe("Any month");
  });

  it("keeps one width: every month of the shown year sits in the sizer", () => {
    const { container } = inLocale(<MonthPicker label="Report month" defaultValue={new CalendarDate(2026, 5, 1)} />);
    const sizers = Array.from(container.querySelectorAll("[data-slot='month-picker-sizer']")).map((s) => s.getAttribute("data-text"));
    expect(sizers).toHaveLength(13);
    expect(sizers).toContain("September 2026");
    expect(sizers).toContain(DS_STRINGS.selectPlaceholder.en);
  });

  it("opens the month grid; picking reports the month's first day and shows its name", async () => {
    const onChange = vi.fn();
    const { container } = inLocale(<MonthPicker label="Report month" defaultValue={new CalendarDate(2026, 3, 1)} onChange={onChange} />);
    fireEvent.click(trigger(container));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("grid").getAttribute("aria-label")).toBe("2026");
    fireEvent.click(within(dialog).getByRole("button", { name: "July 2026" }));
    expect(onChange).toHaveBeenCalledWith(new CalendarDate(2026, 7, 1));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(container.querySelector("[data-slot='month-picker-value']")!.textContent).toBe("July 2026");
  });

  it("controlled: the app's prev/next steps show the new month", () => {
    function Stepper() {
      const [month, setMonth] = React.useState(new CalendarDate(2026, 12, 1));
      return (
        <>
          <button type="button" onClick={() => setMonth((m) => m.add({ months: 1 }))}>next</button>
          <MonthPicker label="Report month" value={month} onChange={(next) => next && setMonth(next)} />
        </>
      );
    }
    const { container } = inLocale(<Stepper />);
    fireEvent.click(screen.getByText("next"));
    expect(container.querySelector("[data-slot='month-picker-value']")!.textContent).toBe("January 2027");
  });

  it("Clear empties it; This month is offered", () => {
    const onChange = vi.fn();
    const { container } = inLocale(<MonthPicker label="Report month" defaultValue={new CalendarDate(2026, 3, 1)} onChange={onChange} />);
    fireEvent.click(trigger(container));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: DS_STRINGS.thisMonth.en })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: DS_STRINGS.clear.en }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("minValue and maxValue count by month: months outside are disabled", () => {
    const { container } = inLocale(
      <MonthPicker label="Report month" defaultValue={new CalendarDate(2026, 6, 1)} minValue={new CalendarDate(2026, 3, 15)} maxValue={new CalendarDate(2026, 9, 1)} />,
    );
    fireEvent.click(trigger(container));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "March 2026" }).hasAttribute("disabled") || within(dialog).getByRole("button", { name: "March 2026" }).getAttribute("aria-disabled") === "true").toBe(false);
    const february = within(dialog).getByRole("button", { name: "February 2026" });
    const october = within(dialog).getByRole("button", { name: "October 2026" });
    for (const month of [february, october]) {
      expect(month.hasAttribute("disabled") || month.getAttribute("aria-disabled") === "true" || month.closest("[aria-disabled='true']") !== null).toBe(true);
    }
  });

  it("submits the month's first day under its name", () => {
    const { container } = inLocale(
      <form>
        <MonthPicker label="Report month" name="month" defaultValue={new CalendarDate(2026, 11, 1)} />
      </form>,
    );
    expect(new FormData(container.querySelector("form")!).get("month")).toBe("2026-11-01");
  });

  it("size and variant reach the frame; the provider's fieldVariant is the default", () => {
    const { container } = inLocale(<MonthPicker label="Report month" size="large" />, "en-GB", { fieldVariant: "filled" });
    const frame = container.querySelector("[data-slot='input-group']")!;
    expect(frame.getAttribute("data-size")).toBe("large");
    expect(frame.getAttribute("data-variant")).toBe("filled");
    cleanup();
    const own = inLocale(<MonthPicker label="Report month" variant="outlined" />, "en-GB", { fieldVariant: "filled" });
    expect(own.container.querySelector("[data-slot='input-group']")!.getAttribute("data-variant")).toBe("outlined");
  });

  it("id lands on the button; disabled disables it", () => {
    const { container } = inLocale(<MonthPicker label="Report month" id="report-month" isDisabled />);
    expect(trigger(container).id).toBe("report-month");
    expect(trigger(container).hasAttribute("disabled")).toBe(true);
  });

  it("required and empty: a DS Form refuses the submit and says so", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { container } = inLocale(
      <Form onSubmit={onSubmit}>
        <MonthPicker label="Report month" name="month" isRequired />
        <button type="submit">Save</button>
      </Form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(requiredLabel("en"))).toBeTruthy();
    expect(container.querySelector("[data-slot='input-group']")!.hasAttribute("data-invalid")).toBe(true);
  });
});
