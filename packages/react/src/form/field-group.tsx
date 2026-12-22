"use client";

import * as React from "react";

import { Button } from "../action/button";
import { ComponentDefaultsProvider, fieldRadiusClass, useFieldSize, useFieldVariant, useRadius, type ComponentRadius } from "../defaults";
import { cn } from "../utils";
import { FieldGroupContext } from "./field-group-context";
import { FIELD_VARIANT, type FieldSize, type FieldVariant } from "./styles";

/** The group's own width below which its segments stack in one column (a container query, so it holds in a dialog). */
export type FieldGroupStackBelow = "30rem" | "40rem" | "48rem";

export type FieldGroupProps = {
  /**
   * The fields, in order: Input, Select, ComboBox, Autocomplete, DatePicker, DateRangePicker, DateField or TimeField,
   * each with its own visible `label`; then at most one Button at the end.
   */
  children: React.ReactNode;
  /** Names the group ("Find a venue"); each field keeps its own label. Give this or `aria-labelledby`. */
  "aria-label"?: string;
  /** The id of a visible heading that names the group. */
  "aria-labelledby"?: string;
  /**
   * The segments' widths as a grid template ("2fr 1fr 1fr auto"). Equal widths by default, and `auto` for a trailing
   * Button.
   */
  columns?: string;
  /** Below this width of the group itself the segments stack in one column. Default `"40rem"`; `false` never stacks. */
  stackBelow?: FieldGroupStackBelow | false;
  /** The size of every field in the group; the provider's default otherwise. */
  size?: FieldSize;
  /** How the frame is drawn, `outlined` (default) or `filled`; the provider's default otherwise. */
  variant?: FieldVariant;
  /** The frame's corners: `none`, `small`, `medium` (the design), `large` or `full`. The provider's default otherwise. */
  radius?: ComponentRadius;
  /** Disables every field and the Button. A field's own `isDisabled` still wins. */
  isDisabled?: boolean;
};

/**
 * Written out per width so Tailwind finds every class: the grid turns into one column, and a segment's divider moves
 * from its start edge to its top edge.
 */
const STACK: Record<FieldGroupStackBelow, { grid: string; segment: string; action: string }> = {
  "30rem": {
    grid: "@max-[30rem]:grid-cols-1",
    segment: "@max-[30rem]:border-s-0 @max-[30rem]:border-t @max-[30rem]:first:border-t-0",
    action: "@max-[30rem]:border-t @max-[30rem]:border-ds-border @max-[30rem]:[&>*]:w-full",
  },
  "40rem": {
    grid: "@max-[40rem]:grid-cols-1",
    segment: "@max-[40rem]:border-s-0 @max-[40rem]:border-t @max-[40rem]:first:border-t-0",
    action: "@max-[40rem]:border-t @max-[40rem]:border-ds-border @max-[40rem]:[&>*]:w-full",
  },
  "48rem": {
    grid: "@max-[48rem]:grid-cols-1",
    segment: "@max-[48rem]:border-s-0 @max-[48rem]:border-t @max-[48rem]:first:border-t-0",
    action: "@max-[48rem]:border-t @max-[48rem]:border-ds-border @max-[48rem]:[&>*]:w-full",
  },
};

/** One frame round every segment: the field look of a single field, drawn once. */
const GROUP =
  "grid grid-cols-(--field-group-columns) items-stretch rounded-ds-control-medium " +
  "border border-(--field-border) bg-(--field-bg) text-ds-text " +
  FIELD_VARIANT + " " +
  "data-[disabled]:border-transparent data-[disabled]:bg-ds-background-disabled";

/**
 * A segment: the field's label inside it, over its value, and a divider at its start edge. The field's own frame is
 * drawn embedded: no border, fill, outline, radius or inline padding of its own. Its description is kept for
 * assistive tech only, and its error row is moved under the group (FieldError).
 */
const SEGMENT =
  "group/segment relative flex min-w-0 flex-col justify-center px-ds-150 py-ds-075 border-s border-ds-border first:border-s-0 " +
  "rounded-[inherit] transition-colors duration-(--ds-duration-instant) ease-ds-standard " +
  "hover:bg-(--field-bg-hovered) has-[[data-invalid]]:bg-ds-background-danger has-[[data-disabled]]:hover:bg-transparent " +
  "[&_.ds-field-stack]:gap-0 " +
  "[&_[data-slot=field-label]]:text-body-small [&_[data-slot=field-label]]:font-normal [&_[data-slot=field-label]]:text-ds-text-subtle " +
  "[&_[data-slot=field-description]]:sr-only " +
  "[&_.ds-field-frame]:min-h-0! [&_.ds-field-frame]:rounded-none! [&_.ds-field-frame]:border-0! [&_.ds-field-frame]:bg-transparent! " +
  "[&_.ds-field-frame]:outline-0! [&_.ds-field-frame]:[--field-pad:0px] [&_.ds-field-frame]:px-0!";

/**
 * The segment's border while it has focus or is invalid: drawn over the frame's edge and the dividers beside it, so
 * the segment reads as one box. Focus is the border's colour, never a ring.
 */
const SEGMENT_EDGE =
  "pointer-events-none absolute -inset-px z-1 rounded-[inherit] border border-transparent " +
  "group-focus-within/segment:border-ds-border-focused group-has-[[data-open]]/segment:border-ds-border-focused " +
  "group-has-[[data-invalid]]/segment:border-ds-border-danger " +
  // Invalid stays red while focused or open, as in Select (compound variants sort after the single ones).
  "group-has-[[data-invalid]]/segment:group-focus-within/segment:border-ds-border-danger " +
  "group-has-[[data-invalid]]/segment:group-has-[[data-open]]/segment:border-ds-border-danger";

const ACTION = "flex items-center p-ds-075 border-s border-ds-border first:border-s-0";

/** Whether a child is the group's trailing Button rather than a field. */
const isAction = (child: React.ReactElement) => child.type === Button;

/**
 * Several fields joined into one frame: a search bar or a compact filter row. Each field keeps its own visible
 * label (drawn inside its segment), keyboard and popover; Tab moves from segment to segment. Focus turns the
 * segment's border the focus colour; an invalid segment takes the danger border and a faint danger fill, and its
 * message shows under the group, still tied to its own field. Below `stackBelow` the segments stack. Every border,
 * divider and corner is a logical property, so the group mirrors in right-to-left.
 *
 * The group takes its width from its parent: it measures its own width to stack, so it has none of its own content.
 * It fills a block parent and stretches as a direct flex item, but inside a wrapper that sizes to its content
 * (inline-block, `w-fit`, a centred stack's child) it collapses, so give that wrapper a width.
 *
 * For one field with prefix or suffix text, icons or buttons, use InputGroup; for a set of fields under a heading,
 * FormSection.
 */
export function FieldGroup({
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  columns,
  stackBelow = "40rem",
  size: ownSize,
  variant: ownVariant,
  radius: ownRadius,
  isDisabled = false,
}: FieldGroupProps) {
  const size = useFieldSize(ownSize);
  const variant = useFieldVariant(ownVariant);
  const radius = useRadius(ownRadius);
  const defaults = React.useMemo(() => ({ size, fieldVariant: variant }), [size, variant]);

  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<{ isDisabled?: boolean }>[];
  const template = columns ?? items.map((child) => (isAction(child) ? "auto" : "minmax(0,1fr)")).join(" ");
  const stack = stackBelow ? STACK[stackBelow] : undefined;

  // One message slot per segment, in segment order, so errors list in the order of the fields, not of their failing.
  const [slots, setSlots] = React.useState<(HTMLElement | null)[]>([]);
  // One stable ref callback per index: a new function each render would detach and reattach the slot every time.
  const refs = React.useRef<((node: HTMLElement | null) => void)[]>([]);
  const slotRef = (index: number) =>
    (refs.current[index] ??= (node: HTMLElement | null) =>
      setSlots((current) => (current[index] === node ? current : Object.assign([...current], { [index]: node }))));
  const contexts = React.useMemo(() => items.map((_, index) => ({ errors: slots[index] ?? null })), [items.length, slots]);

  const unnamed = !ariaLabel && !ariaLabelledBy;
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && unnamed) {
      console.warn("FieldGroup: no accessible name. Give an aria-label or aria-labelledby that names the whole group.");
    }
  }, [unnamed]);

  return (
    <div data-slot="field-group-root" className="@container flex w-full min-w-0 flex-col gap-ds-050">
      <div
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-disabled={isDisabled || undefined}
        data-slot="field-group"
        data-variant={variant}
        data-size={size}
        data-disabled={isDisabled || undefined}
        style={{ "--field-group-columns": template } as React.CSSProperties}
        className={cn(GROUP, stack?.grid, fieldRadiusClass(radius))}
      >
        <ComponentDefaultsProvider value={defaults}>
          {items.map((child, index) => {
              const own = child.props.isDisabled;
              const item = isDisabled && own === undefined ? React.cloneElement(child, { isDisabled: true }) : child;
              return isAction(child) ? (
                <div key={child.key ?? index} data-slot="field-group-action" className={cn(ACTION, stack?.action)}>
                  {item}
                </div>
              ) : (
                <div key={child.key ?? index} data-slot="field-group-segment" className={cn(SEGMENT, stack?.segment)}>
                  <FieldGroupContext.Provider value={contexts[index]!}>{item}</FieldGroupContext.Provider>
                  <span aria-hidden data-slot="field-group-edge" className={SEGMENT_EDGE} />
                </div>
              );
            })}
        </ComponentDefaultsProvider>
      </div>
      <div data-slot="field-group-messages" className="flex flex-col gap-ds-025 [&:not(:has(>:not(:empty)))]:hidden">
        {items.map((child, index) => (
          <div key={child.key ?? index} ref={slotRef(index)} className="contents" />
        ))}
      </div>
    </div>
  );
}
