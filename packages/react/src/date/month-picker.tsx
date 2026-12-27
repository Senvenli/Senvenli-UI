"use client";

import * as React from "react";
import {
  Button as AriaButton,
  ButtonContext,
  DatePicker as AriaDatePicker,
  DatePickerStateContext,
  Dialog,
  Popover,
  useLocale,
  type DateValue,
} from "react-aria-components";
import { type CalendarDate } from "@internationalized/date";

import { cn } from "../utils";
import { ComponentDefaultsProvider } from "../defaults";
import { IconGlyph } from "../display/icon";
import { FieldDescription, FieldError, FieldLabel } from "../form/field-parts";
import { InputGroup } from "../form/input-group";
import { FIELD_ICON, FIELD_STACK } from "../form/styles";
import { formatDateTime, selectPlaceholder } from "../i18n";
import { formValue, useDateValidation, type FieldCommon } from "./fields";
import { MonthGrid } from "./month-grid";
import { MONTH_FORMAT, boundsErrors, isError } from "./bounds";
import { PICKER_POPOVER, PickerActions } from "./pickers";

export type MonthPickerProps = Omit<FieldCommon, "id"> & {
  /**
   * The month: its first day, a calendar date with no time zone. A value later in its month shows (and is judged as)
   * that month. Picking reports the month's first day; Clear reports `null`.
   */
  value?: CalendarDate | null;
  defaultValue?: CalendarDate | null;
  onChange?: (value: CalendarDate | null) => void;
  /** The earliest and the latest month that can be picked; counted by month, so any day in a month allows that month. */
  minValue?: CalendarDate;
  maxValue?: CalendarDate;
  /** Your own check; return the message to show, or nothing when the month is fine. */
  validate?: (value: CalendarDate | null) => string | string[] | true | null | undefined;
  /** Shown while no month is picked. "Select" in the provider locale by default. */
  placeholder?: string;
  /** "This month" in the popover: the location's zone; the device's by default. */
  timeZone?: string;
  /** Close the popover once a month is picked (default). */
  shouldCloseOnSelect?: boolean;
  /** The id of the button that opens the months: `document.getElementById(id).focus()` puts the user on the field. */
  id?: string;
};

/** A month's display name in the locale ("November 2026", "Kasım 2026"), through the locale fallback the fields use. */
function monthName(locale: string, date: CalendarDate) {
  return formatDateTime(locale, MONTH_FORMAT, Date.UTC(date.year, date.month - 1, 1));
}

/**
 * The button that fills the field: the month's name (or the placeholder) and the calendar icon. Its name is the label
 * and the month ("Report month, November 2026"), not React Aria's "Calendar". Every month of the shown year sits
 * invisibly in the same grid cell, so the field keeps one width as the month changes (no jump under prev/next buttons).
 */
function MonthTrigger({ placeholder, id }: { placeholder?: string; id?: string }) {
  const state = React.useContext(DatePickerStateContext);
  const context = React.useContext(ButtonContext) as { "aria-labelledby"?: string } | null;
  const { locale } = useLocale();
  const valueId = React.useId();
  const value = (state?.value ?? null) as CalendarDate | null;
  const year = value?.year ?? new Date().getFullYear();
  const empty = placeholder ?? selectPlaceholder(locale);
  const sizers = React.useMemo(
    () => [empty, ...Array.from({ length: 12 }, (_, index) => formatDateTime(locale, MONTH_FORMAT, Date.UTC(year, index, 1)))],
    [empty, locale, year],
  );
  // React Aria names the button "<button id> <label id>": the label stays, the button's own "Calendar" gives way to the month.
  const labelIds = context?.["aria-labelledby"]?.split(" ").slice(1).join(" ");
  return (
    <AriaButton
      id={id}
      data-slot="month-picker-trigger"
      aria-labelledby={[labelIds, valueId].filter(Boolean).join(" ")}
      className={cn(
        "-mx-(--field-pad) flex min-w-0 flex-1 cursor-pointer items-center gap-ds-075 self-stretch px-(--field-pad) text-start outline-hidden",
        "data-[disabled]:cursor-not-allowed",
      )}
    >
      <span className="grid min-w-0 flex-1">
        {sizers.map((text, index) => (
          <span
            key={index}
            aria-hidden
            data-slot="month-picker-sizer"
            data-text={text}
            className="invisible col-start-1 row-start-1 h-0 truncate before:content-[attr(data-text)]"
          />
        ))}
        <span
          id={valueId}
          data-slot="month-picker-value"
          data-placeholder={value ? undefined : ""}
          className="col-start-1 row-start-1 min-w-0 truncate data-[placeholder]:text-(--field-placeholder,var(--ds-text-subtlest))"
        >
          {value ? monthName(locale, value) : empty}
        </span>
      </span>
      <IconGlyph name="calendar" className={FIELD_ICON} />
    </AriaButton>
  );
}

/** The form input: the month's first day as an ISO date, "" for none. */
function MonthFormValue({ name, form }: { name?: string; form?: string }) {
  const state = React.useContext(DatePickerStateContext);
  if (!name) return null;
  return <input type="hidden" name={name} form={form} value={formValue(state?.value ?? null)} />;
}

/**
 * A month shown by its name ("November 2026") on a button that opens the twelve months under a year stepper, with
 * "This month" and "Clear": a report period, a statement month, a from–to month filter. Nothing is typed. For a month
 * that is typed (a card's expiry), use DatePicker `granularity="month"` or DateField `granularity="month"`. Beside
 * previous and next Buttons of the same `size` it steps month by month (see the docs example).
 */
export function MonthPicker({
  label, description, errorMessage, isOptional, validate, onBlur, onChange, value, defaultValue, minValue: min, maxValue: max,
  placeholder, timeZone, shouldCloseOnSelect = true, requiredValidation, id, size, variant, radius, name, ...rest
}: MonthPickerProps) {
  const { locale } = useLocale();
  const { timing, emptyError, value: held } = useDateValidation<DateValue>({
    validate: validate as ((value: DateValue | null) => string | string[] | true | null | undefined) | undefined,
    value, defaultValue, isRequired: rest.isRequired, requiredValidation, onBlur,
    onChange: onChange as ((value: DateValue | null) => void) | undefined,
  });
  // A month's value is its first day: a minimum later in its month still lets that month through.
  const minValue = min?.set({ day: 1 });
  const invalid = emptyError ? true : rest.isInvalid;
  const ownValidate = timing.validate as ((value: DateValue | null) => string | string[] | true | null | undefined) | undefined;
  return (
    <ComponentDefaultsProvider value={{ radius, fieldVariant: variant }}>
      <AriaDatePicker<DateValue>
        {...rest}
        minValue={minValue}
        maxValue={max}
        isInvalid={invalid}
        value={held}
        defaultValue={defaultValue}
        granularity="day"
        shouldCloseOnSelect={shouldCloseOnSelect}
        validationBehavior={timing.validationBehavior}
        validate={(next) => {
          const own = ownValidate?.(next);
          return isError(own) ? own : boundsErrors(next && next.set({ day: 1 }), { minValue, maxValue: max }, locale, "month");
        }}
        onBlur={timing.onBlur}
        onChange={timing.onChange as (value: DateValue | null) => void}
        data-slot="month-picker"
        className={FIELD_STACK}
      >
        {({ isInvalid, isDisabled }) => (
          <>
            <FieldLabel isRequired={rest.isRequired} isOptional={isOptional}>{label}</FieldLabel>
            <InputGroup isDisabled={isDisabled} isInvalid={isInvalid} size={size}>
              <MonthTrigger placeholder={placeholder} id={id} />
            </InputGroup>
            <MonthFormValue name={name} />
            {description && <FieldDescription>{description}</FieldDescription>}
            <FieldError>{emptyError ?? errorMessage}</FieldError>
            <Popover data-slot="month-picker-popover" placement="bottom start" offset={4} className={PICKER_POPOVER}>
              <Dialog data-slot="month-picker-dialog" className="flex flex-col gap-ds-100 outline-hidden">
                <MonthGrid minValue={min} maxValue={max} timeZone={timeZone} shouldCloseOnSelect={shouldCloseOnSelect} />
                <PickerActions timeZone={timeZone} month={{ minValue: min, maxValue: max }} />
              </Dialog>
            </Popover>
          </>
        )}
      </AriaDatePicker>
    </ComponentDefaultsProvider>
  );
}
