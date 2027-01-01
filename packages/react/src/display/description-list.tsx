"use client";

import * as React from "react";
import { useLocale } from "react-aria-components";

import { cn } from "../utils";
import { copyValueLabel, notSetLabel } from "../i18n";
import { CopyButton } from "../action/copy-button";

export type DescriptionListItem = {
  /** Stable key; defaults to the label when it is a string. */
  id?: string;
  label: string;
  /** null, undefined or "" shows "—" (said as "Not set"), never a blank. */
  value?: React.ReactNode;
  /** A trailing action for this field ("Edit"). */
  action?: React.ReactNode;
  /** Text a user may copy (an ID, a reference): adds an inline copy button. */
  copyValue?: string;
  /** The sum of the rows above ("Total"): a stronger rule over it, label and value in medium weight. For `rows`. */
  isTotal?: boolean;
};

export type DescriptionListProps = {
  items: DescriptionListItem[];
  /** `rows` (label beside value, rules between) for detail pages and side panels; `stacked` for summaries and cards. */
  layout?: "rows" | "stacked";
  /** Columns for `stacked`; default fills 150px+ columns. */
  columns?: 2 | 3 | 4;
  /**
   * Where the values of `rows` stand: `start` (default) in their own column, or `end` against the far edge, for prices and
   * other figures that are compared. With `end` label and value stay on one line in a narrow container too.
   */
  align?: "start" | "end";
};

const STACKED_COLUMNS = {
  auto: "@min-[480px]:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]",
  2: "@min-[480px]:grid-cols-2",
  3: "@min-[480px]:grid-cols-3",
  4: "@min-[480px]:grid-cols-4",
} as const;

/** The copy control of a field: the shared CopyButton, shown on hover or focus of the field and while it reports. */
function FieldCopy({ text, label }: { text: string; label: string }) {
  const { locale } = useLocale();
  return (
    <span
      data-slot="description-list-copy-control"
      // Shown on hover or keyboard focus of the field; always on touch screens, which have no hover; and while the
      // button shows its check or cross.
      className="opacity-0 transition-opacity group-hover/field:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 has-[[data-result]]:opacity-100"
    >
      <CopyButton value={text} aria-label={copyValueLabel(locale, label)} />
    </span>
  );
}

const isEmpty = (value: React.ReactNode) => value === null || value === undefined || value === "";

/**
 * The fields of one record as label–value pairs on <dl>/<dt>/<dd>. Rows
 * collapse to stacked below 480px of container width. Values line up their
 * figures (tabular).
 */
export function DescriptionList({ items, layout = "rows", columns, align = "start" }: DescriptionListProps) {
  const { locale } = useLocale();
  const rows = layout === "rows";
  const atEnd = rows && align === "end";
  return (
    <div data-slot="description-list-container" className="@container w-full">
      <dl
        data-slot="description-list"
        data-layout={layout}
        data-align={atEnd ? "end" : undefined}
        className={cn(
          "m-0 grid text-body text-ds-text",
          atEnd ? "grid-cols-1" : rows ? "grid-cols-1 @min-[480px]:grid-cols-[minmax(120px,180px)_1fr] @min-[480px]:gap-x-ds-200" : cn("grid-cols-1 gap-ds-200", STACKED_COLUMNS[columns ?? "auto"]),
        )}
      >
        {items.map((item, index) => (
          <div
            key={item.id ?? `${index}-${item.label}`}
            data-slot="description-list-item"
            data-total={rows && item.isTotal ? "" : undefined}
            className={cn(
              "group/field min-w-0",
              rows && (item.isTotal ? "border-ds-border-bold font-medium" : "border-ds-border"),
              atEnd
                ? "flex items-baseline justify-between gap-ds-200 border-t py-ds-100 first:border-t-0"
                : rows
                // A rule between rows, not above the first; the label sits on the value's first baseline.
                ? "flex flex-col gap-ds-025 border-t py-ds-100 first:border-t-0 @min-[480px]:col-span-2 @min-[480px]:grid @min-[480px]:grid-cols-subgrid @min-[480px]:items-baseline @min-[480px]:gap-x-ds-200 @min-[480px]:gap-y-0"
                : "flex flex-col gap-ds-025",
            )}
          >
            <dt data-slot="description-list-label" className={cn("m-0", rows && item.isTotal ? "text-ds-text" : "text-ds-text-subtle", !rows && "text-body-small", atEnd && "min-w-0")}>{item.label}</dt>
            <dd data-slot="description-list-value" className={cn("m-0 flex min-w-0 items-center gap-ds-100 tabular-nums", atEnd && "justify-end text-end")}>
              {isEmpty(item.value) ? (
                <span data-slot="description-list-empty" className="text-ds-text-subtlest">
                  <span aria-hidden>—</span>
                  <span className="sr-only">{notSetLabel(locale)}</span>
                </span>
              ) : (
                <span data-slot="description-list-value-text" className="min-w-0">{item.value}</span>
              )}
              {item.copyValue && <FieldCopy text={item.copyValue} label={item.label} />}
              {item.action != null && <span data-slot="description-list-action" className="ms-auto shrink-0">{item.action}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
