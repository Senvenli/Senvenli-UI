"use client";

import * as React from "react";
import {
  Label as AriaLabel,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  useLocale,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";

import { cn } from "../utils";
import { limitExceededLabel, overLimitLabel } from "../i18n";
import { FieldDescription, FieldError, FieldLabel } from "./field-parts";
import { InputGroup } from "./input-group";
import { ComponentDefaultsProvider, splitFieldLook, type WithFieldVariant, type WithRadius } from "../defaults";
import { FIELD_STACK, INPUT } from "./styles";
import { useFieldValidation, type RequiredValidation } from "./validation";
import { splitDataAttributes } from "./data-attributes";

/** The field is 72px minimum, grows with the content up to 240px, then scrolls (design). */
export const TEXTAREA_MIN_HEIGHT = 72;
export const TEXTAREA_MAX_HEIGHT = 240;
/** The frame's block padding (`py-ds-100` × 2); the textarea itself gets the rest. */
const FRAME_PADDING = 16;

type TextAreaFieldProps = Omit<AriaTextFieldProps, "className" | "style" | "children" | "maxLength"> & {
  label: React.ReactNode;
  /**
   * Keeps the label for screen readers only: it still names the field, but takes no
   * space. For a field whose purpose the surface already shows, such as a chat reply box under its
   * conversation. A visible label stays the default.
   */
  isLabelHidden?: boolean;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  isOptional?: boolean;
  placeholder?: string;
  /**
   * Shows the counter. The user may type or paste past it; the field turns
   * invalid and blocks on submit, so pasted text is never cut silently.
   */
  maxLength?: number;
  /**
   * Shows the "89 / 500" count under the field; `true` by default whenever `maxLength`
   * is set. `false` hides only the visible count: the limit still marks the field invalid past
   * `maxLength`, and screen readers still hear when it is exceeded.
   */
  showCounter?: boolean;
  /**
   * Who says an empty required field is missing: `field` (default) or `app`. With `app` a DS
   * Form's `onSubmit` runs with the field empty, and the app's own error must clear on change. See
   * {@link RequiredValidation} for the whole contract.
   */
  requiredValidation?: RequiredValidation;
  /**
   * The least it shows, in lines of text: `10` for a long document, `1` for a reply box that starts as one line. Without it, the design's 72px (about three
   * lines). The field still grows with its content up to `maxRows`.
   */
  minRows?: number;
  /**
   * The most it grows to, in lines, before it scrolls; `"none"` to grow with the content and let the page scroll
   * (a long document, so there is one scroll, not a box inside the page). Without it, the design's 240px.
   */
  maxRows?: number | "none";
};

type Rows = { minRows?: number; maxRows?: number | "none" };

/** A line count's height: lines times the field's line height, plus its own padding and border. */
function rowsHeight(node: HTMLTextAreaElement, rows: number) {
  const style = getComputedStyle(node);
  const line = parseFloat(style.lineHeight) || 20;
  const chrome = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0) + (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
  return rows * line + chrome;
}

/** Grows the textarea to its content between its minimum and maximum height (the design's, or `minRows`/`maxRows`). */
function measure(node: HTMLTextAreaElement, { minRows, maxRows }: Rows) {
  node.style.height = "auto";
  const min = minRows !== undefined ? rowsHeight(node, minRows) : TEXTAREA_MIN_HEIGHT - FRAME_PADDING;
  const max = maxRows === "none" ? Number.POSITIVE_INFINITY : maxRows !== undefined ? Math.max(rowsHeight(node, maxRows), min) : Math.max(TEXTAREA_MAX_HEIGHT - FRAME_PADDING, min);
  node.style.height = `${Math.min(Math.max(node.scrollHeight, min), max)}px`;
  node.style.overflowY = node.scrollHeight > max ? "auto" : "hidden";
}

/** Re-measures on every value change and whenever the width changes (wrapping, fonts, layout). */
function useAutoGrow(ref: React.RefObject<HTMLTextAreaElement | null>, value: string, rows: Rows) {
  const { minRows, maxRows } = rows;
  const bounds = React.useRef(rows);
  bounds.current = rows;
  React.useLayoutEffect(() => {
    if (ref.current) measure(ref.current, { minRows, maxRows });
  }, [ref, value, minRows, maxRows]);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let width = node.clientWidth;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth !== width) {
        width = node.clientWidth;
        measure(node, bounds.current);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
}

/** Multi-line text: notes, damage reports, messages. */
const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  { label, isLabelHidden, description, errorMessage, isOptional, placeholder, maxLength, showCounter = true, value, defaultValue, onChange, validate, onBlur, requiredValidation, minRows, maxRows, ...rest },
  forwardedRef,
) {
  const { locale } = useLocale();
  const local = React.useRef<HTMLTextAreaElement | null>(null);
  const ref = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      local.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? "");
  const text = value ?? uncontrolled;
  useAutoGrow(local, text, { minRows, maxRows });

  const over = maxLength !== undefined ? text.length - maxLength : 0;
  const limitCheck = React.useCallback(
    (current: string) => {
      if (maxLength !== undefined && current.length > maxLength) return overLimitLabel(locale, current.length - maxLength);
      return validate?.(current);
    },
    [locale, maxLength, validate],
  );
  const timing = useFieldValidation<string>({
    validate: limitCheck,
    value: value,
    initialValue: value ?? defaultValue ?? "",
    isRequired: rest.isRequired,
    requiredValidation,
    onBlur: onBlur as ((event: React.FocusEvent) => void) | undefined,
    onChange,
    validationBehavior: rest.validationBehavior,
  });
  const counterId = React.useId();
  const counted = maxLength !== undefined && showCounter;
  const { wrapperProps, controlData } = splitDataAttributes(rest);

  return (
    <AriaTextField
      {...wrapperProps}
      value={text}
      onChange={(next) => {
        if (value === undefined) setUncontrolled(next);
        timing.onChange?.(next);
      }}
      validationBehavior={timing.validationBehavior}
      validate={timing.validate}
      onBlur={timing.onBlur}
      aria-describedby={[rest["aria-describedby"], counted ? counterId : undefined].filter(Boolean).join(" ") || undefined}
      data-slot="text-area"
      className={FIELD_STACK}
    >
      {({ isInvalid, isDisabled }) => (
        <>
          {isLabelHidden ? (
            <AriaLabel data-slot="field-label" className="sr-only">
              {label}
            </AriaLabel>
          ) : (
            <FieldLabel isRequired={rest.isRequired} isOptional={isOptional}>
              {label}
            </FieldLabel>
          )}
          <InputGroup multiline isDisabled={isDisabled} isInvalid={isInvalid}>
            <AriaTextArea
              {...controlData}
              ref={ref}
              placeholder={placeholder}
              data-slot="text-area-input"
              // A textarea is two rows high by itself, and its content is measured against that: one line needs one row.
              rows={minRows !== undefined && minRows < 2 ? 1 : undefined}
              className={cn(INPUT, "text-body resize-none")}
              // Before the first measure (server render): the minimum in lines (`lh`), or the design's 72px.
              style={{ minHeight: minRows !== undefined ? `${minRows}lh` : TEXTAREA_MIN_HEIGHT - FRAME_PADDING }}
            />
          </InputGroup>
          {(description || counted) && (
            <div className="flex items-start justify-between gap-ds-200">
              {description ? <FieldDescription>{description}</FieldDescription> : <span />}
              {counted && (
                <span
                  id={counterId}
                  data-slot="text-area-counter"
                  // "89 / 500" in every locale: on an RTL page the bidi algorithm would show "500 / 89".
                  dir="ltr"
                  className={cn("shrink-0 text-body-small tabular-nums", over > 0 ? "text-ds-text-danger" : "text-ds-text-subtlest")}
                >
                  {new Intl.NumberFormat(locale).format(text.length)} / {new Intl.NumberFormat(locale).format(maxLength)}
                </span>
              )}
            </div>
          )}
          {maxLength !== undefined && (
            <span aria-live="polite" data-slot="text-area-limit-status" className="sr-only">
              {over > 0 ? limitExceededLabel(locale) : ""}
            </span>
          )}
          <FieldError>{over > 0 ? undefined : errorMessage}</FieldError>
        </>
      )}
    </AriaTextField>
  );
});

export type TextAreaProps = TextAreaFieldProps & WithRadius & WithFieldVariant;

/** Several lines of text, with a label, description, error and an optional character count. */
export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(allProps, ref) {
  const [look, props] = splitFieldLook(allProps);
  return (
    <ComponentDefaultsProvider value={look}>
      <TextAreaField {...props} ref={ref} />
    </ComponentDefaultsProvider>
  );
});
