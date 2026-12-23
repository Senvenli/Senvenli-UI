/**
 * Field recipes. The frame is a React Aria `Group`, so it gets
 * `data-hovered`, `data-focus-within`, `data-invalid` and `data-disabled`.
 *
 * Focus (a design rule): no ring and no extra line. Only the field's own 1px
 * border changes colour to `ds-border-focused`; size and weight never change.
 * Invalid is a 2px edge in `ds-border-danger` (the border plus a 1px outline
 * pulled inside it with `-outline-offset-2`, which paints above the addons'
 * fill) and stays red while the field is focused, so the error never
 * disappears under the caret.
 */
/**
 * How a field is drawn: `outlined` (default) a bold border on the input surface; `filled` a neutral fill with a
 * soft border, the old kit's look (Mantine's `filled`, HeroUI's `flat`). Only the resting and hovered colours
 * differ: focus, invalid and disabled are the same in both.
 */
export type FieldVariant = "outlined" | "filled";

/**
 * The variant as three custom properties on the frame (`data-variant`), so the focus, invalid and disabled
 * classes keep overriding the border and fill exactly as before, whatever the variant.
 */
export const FIELD_VARIANT =
  "[--field-border:var(--ds-border-bold)] [--field-bg:var(--ds-background-input)] [--field-bg-hovered:var(--ds-background-input-hovered)] " +
  "[--field-placeholder:var(--ds-text-subtlest)] " +
  "data-[variant=filled]:[--field-border:var(--ds-border)] data-[variant=filled]:[--field-bg:var(--ds-background-neutral)] " +
  "data-[variant=filled]:[--field-bg-hovered:var(--ds-background-neutral-hovered)] " +
  // On the neutral fill the subtlest text falls under 4.5:1 in dark; placeholders take the subtle step there.
  "data-[variant=filled]:[--field-placeholder:var(--ds-text-subtle)]";

/**
 * The same field looks without the data attribute, for a control that is not a field but must look like one (Button
 * `variant="field"` beside a field): the border, fill and hovered fill of `outlined` or `filled`.
 */
export const FIELD_LOOK_VARS: Record<FieldVariant, string> = {
  outlined: "[--field-border:var(--ds-border-bold)] [--field-bg:var(--ds-background-input)] [--field-bg-hovered:var(--ds-background-input-hovered)]",
  filled: "[--field-border:var(--ds-border)] [--field-bg:var(--ds-background-neutral)] [--field-bg-hovered:var(--ds-background-neutral-hovered)]",
};

/** `ds-field-frame` marks the frame (as `ds-field-stack` marks the stack), so a FieldGroup can draw it embedded. */
export const FIELD_FRAME =
  "ds-field-frame relative flex w-full items-center gap-ds-075 rounded-ds-control-medium [--ds-field-radius:var(--ds-radius-control-medium,var(--ds-radius-medium))] border border-(--field-border) bg-(--field-bg) text-ds-text outline-hidden " +
  FIELD_VARIANT + " " +
  "transition-colors duration-(--ds-duration-instant) ease-ds-standard " +
  "data-[hovered]:bg-(--field-bg-hovered) " +
  "data-[focus-within]:border-ds-border-focused " +
  "data-[invalid]:border-ds-border-danger data-[invalid]:outline-1 data-[invalid]:outline-solid data-[invalid]:-outline-offset-2 data-[invalid]:outline-ds-border-danger " +
  "data-[invalid]:data-[focus-within]:border-ds-border-danger data-[invalid]:data-[focus-within]:outline-ds-border-danger " +
  "data-[disabled]:border-transparent data-[disabled]:bg-ds-background-disabled data-[disabled]:text-ds-text-disabled";

export type FieldSize = "small" | "medium" | "large";

/**
 * What a field holds is 16px below 640px, whatever its size: iPhone Safari zooms the page in when a smaller input gets
 * the focus. The label, the description and the error keep their size.
 */
export const PHONE_TEXT = "max-sm:text-body-large";

/** `--field-pad` carries the inline padding so addons can sit flush with the edge. */
export const FIELD_SIZE: Record<FieldSize, string> = {
  medium: "min-h-ds-control [--field-pad:var(--ds-space-150)] px-(--field-pad) " + PHONE_TEXT,
  small: "min-h-ds-control-compact [--field-pad:var(--ds-space-100)] px-(--field-pad) " + PHONE_TEXT,
  large: "min-h-ds-control-large [--field-pad:var(--ds-space-200)] px-(--field-pad) text-body-large",
};

export const INPUT =
  "min-w-0 flex-1 self-stretch bg-transparent text-inherit outline-hidden placeholder:text-(--field-placeholder,var(--ds-text-subtlest)) disabled:cursor-not-allowed " + PHONE_TEXT;

/**
 * A field's label: 14px, medium, in the full text colour, the size of the value under it (HeroUI v3, shadcn and
 * Mantine's default do the same). One label for every field, the slider, the meter and the progress bar.
 */
export const LABEL = "flex items-baseline gap-ds-050 text-body font-medium text-ds-text";
export const REQUIRED_MARK = "text-ds-text-danger";
export const OPTIONAL_MARK = "font-normal text-ds-text-subtlest";
export const DESCRIPTION = "text-body-small text-ds-text-subtlest";
export const ERROR = "flex items-center gap-ds-050 text-body-small text-ds-text-danger";
/** A field's stack: label, control, description, error. `ds-field-stack` lets a horizontal FormGroup lay it out as a row. */
export const FIELD_STACK = "ds-field-stack flex min-w-0 flex-col gap-ds-050";

export const ADDON =
  "flex shrink-0 items-center self-stretch bg-ds-surface-sunken px-ds-100 text-body text-ds-text-subtle tabular-nums select-none";
/** Flush with the frame's start edge, divided from the value by `ds-border`. */
/** Parts inside the frame take its radius minus the 1px border (`--ds-field-radius`), so their fill never crosses the curve. */
export const ADDON_START = "-ms-(--field-pad) rounded-s-[max(0px,calc(var(--ds-field-radius,var(--ds-radius-medium))-1px))] border-e border-ds-border";
/** At the end; flush with the edge unless something (a stepper) follows it. */
export const ADDON_END = "border-s border-ds-border";
export const ADDON_END_FLUSH = "-me-(--field-pad) rounded-e-[max(0px,calc(var(--ds-field-radius,var(--ds-radius-medium))-1px))]";

export const INLINE_ACTION =
  "inline-flex size-6 shrink-0 items-center justify-center rounded-[max(var(--ds-radius-small),calc(var(--ds-field-radius,var(--ds-radius-medium))-6px))] text-ds-icon-subtle cursor-pointer outline-hidden " +
  "data-[hovered]:bg-ds-background-neutral-subtle-hovered data-[pressed]:bg-ds-background-neutral-pressed " +
  "data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused";

export const FIELD_ICON = "size-ds-icon shrink-0 text-ds-icon-subtle";
