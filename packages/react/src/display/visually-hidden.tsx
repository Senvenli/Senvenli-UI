import * as React from "react";

export type VisuallyHiddenProps = {
  children: React.ReactNode;
  /** `span` (default) inside a line, `div` for a block (a hidden heading that names a region). */
  elementType?: "span" | "div" | "h2" | "h3" | "label";
  /** Shown while it, or something in it, has keyboard focus: a skip link, a hidden "edit" action. */
  isFocusable?: boolean;
  id?: string;
  /**
   * Reads the text aloud when it changes: `polite` waits for a pause ("3 results", "Saved"), `assertive` interrupts, for
   * an error that cannot wait. Keep it on the page from the start and change only its text; empty, it is silent.
   */
  live?: "polite" | "assertive";
};

/** The role and the explicit attributes, which older screen readers need beside each other. */
const LIVE = {
  polite: { role: "status", "aria-live": "polite", "aria-atomic": true },
  assertive: { role: "alert", "aria-live": "assertive", "aria-atomic": true },
} as const;

/**
 * Text that screen readers read but the page does not show: the name of an icon-only control's context, a heading
 * for a region the layout already makes obvious. Never hide something a sighted user needs.
 */
export function VisuallyHidden({ children, elementType: Element = "span", isFocusable, id, live }: VisuallyHiddenProps) {
  return (
    <Element id={id} {...(live && LIVE[live])} data-slot="visually-hidden" className={isFocusable ? "sr-only focus-within:not-sr-only focus:not-sr-only" : "sr-only"}>
      {children}
    </Element>
  );
}
