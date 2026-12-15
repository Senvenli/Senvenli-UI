import * as React from "react";

import { cn } from "../utils";

/** Texts that differ only in their digits are equally wide in tabular figures, so one of them is enough. */
const shape = (text: string) => text.replace(/\p{Nd}/gu, "0");

export type ValueFrameProps = {
  /** Every text the trigger can show: the options, the empty text ("All"), the summaries ("2 selected"). */
  texts: readonly string[];
  /** A cap on the width; a longer value is cut with an ellipsis. */
  className?: string;
  children: string;
};

/**
 * The value inside a trigger Button (a filter, the page size), as wide as the longest text it can show, so the button
 * keeps its width as the value changes. Internal. As in Select, the other texts sit invisibly in the same grid cell,
 * drawn by ::before from an attribute: they stay out of textContent, find-in-page, copy and assistive tech.
 */
export function ValueFrame({ texts, className, children }: ValueFrameProps) {
  const sizers = [...new Map(texts.map((text) => [shape(text), text])).values()];
  return (
    <span data-slot="button-value-frame" className={cn("grid min-w-0 text-start tabular-nums", className)}>
      {sizers.map((text) => (
        <span
          key={text}
          aria-hidden
          data-slot="button-value-sizer"
          data-text={text}
          className="invisible col-start-1 row-start-1 h-0 truncate before:content-[attr(data-text)]"
        />
      ))}
      <span data-slot="button-value" className="col-start-1 row-start-1 min-w-0 truncate">
        {children}
      </span>
    </span>
  );
}
