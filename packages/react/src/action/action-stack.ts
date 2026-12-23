"use client";

import * as React from "react";

/**
 * A row of actions that is never ragged: side by side while all fit, otherwise one under the other, each as wide as the
 * row. On phones (below 640px) side by side they fill the row: equally wide while each label fits its share, otherwise
 * the longer one takes what it needs. `useActionStack` sets `data-stacked`; before it runs (server HTML) the row wraps as any flex row does.
 * The main action ends up on top, so a row that has it last (aligned to the end) takes `ACTION_STACK_REVERSED`.
 */
const FILL =
  "max-sm:[&:not([data-stacked]):not(:has(>:not(button,a)))>*:not(:only-child):not([data-icon-only])]:flex-1 " +
  "max-sm:[&:not([data-stacked]):not(:has(>:not(button,a)))>*:not(:only-child):not([data-icon-only])]:min-w-max";
const STACKED =
  "data-[stacked]:w-full data-[stacked]:items-stretch data-[stacked]:[&>*]:h-auto data-[stacked]:[&>*]:min-h-ds-control " +
  "data-[stacked]:[&>*]:w-full data-[stacked]:[&>*]:py-ds-075 data-[stacked]:[&>*]:whitespace-normal";
export const ACTION_STACK = `data-[stacked]:flex-col ${STACKED} ${FILL}`;
export const ACTION_STACK_REVERSED = `data-[stacked]:flex-col-reverse ${STACKED} ${FILL}`;

/** The two actions of a dialog on a phone: 8px side padding, so more pairs fit side by side. */
export const ACTION_TIGHT = "max-sm:[&>button]:px-ds-100";

/** Whether the row, laid out as a wrapping row, needs a second line. Only for rows of buttons and links, nothing else. */
function wraps(row: HTMLElement) {
  const actions = [...row.children] as HTMLElement[];
  const first = actions[0];
  if (!first || actions.length < 2 || first.offsetHeight === 0 || !actions.every((action) => action.matches("button, a"))) return false;
  return actions.some((action) => action.offsetTop >= first.offsetTop + first.offsetHeight);
}

/**
 * Keeps `data-stacked` on a wrapping flex row of actions in step with its width. The attribute is set on the element,
 * not through state: the answer comes from a layout without it, in the same frame, before anything is painted.
 */
export function useActionStack(given?: React.RefObject<HTMLDivElement | null>) {
  const own = React.useRef<HTMLDivElement>(null);
  const ref = given ?? own;
  // After every render: a label, a locale or the number of actions may have changed.
  React.useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    const update = () => {
      row.removeAttribute("data-stacked");
      if (wraps(row)) row.setAttribute("data-stacked", "");
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    // In the next frame: stacking changes the row's height, which inside the callback would be a resize loop.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    observer.observe(row);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });
  return ref;
}
