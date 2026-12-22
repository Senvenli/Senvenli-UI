"use client";

import * as React from "react";

import { cn } from "../utils";
import { ACTION_STACK, ACTION_STACK_REVERSED, useActionStack } from "./action-stack";

export type ActionGroupProps = {
  /** Two or more Buttons. The main one is last with `align="end"`, first otherwise; stacked, it is on top either way. */
  children: React.ReactNode;
  /** Where the row sits while everything fits side by side. */
  align?: "start" | "center" | "end";
};

const ALIGN = { start: "justify-start", center: "justify-center", end: "justify-end" } as const;

/**
 * The actions of a form, a card or a panel: side by side while they fit, otherwise one under the other, each as wide as
 * the group. On phones the row is filled: equally wide buttons, or more for a longer label. Never two rows of buttons with different widths. The footers of Dialog, AlertDialog, Drawer, Card and Form
 * and EmptyState's actions do the same on their own; use this for a row of your own.
 */
export function ActionGroup({ children, align = "end" }: ActionGroupProps) {
  const ref = useActionStack();
  return (
    <div ref={ref} data-slot="action-group" className={cn("flex w-full flex-wrap items-center gap-ds-100", ALIGN[align], align === "end" ? ACTION_STACK_REVERSED : ACTION_STACK)}>
      {children}
    </div>
  );
}
