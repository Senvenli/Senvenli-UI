"use client";

import * as React from "react";

/**
 * The footer of a Dialog that has no actions of its own, lent to content that brings its own buttons (ImageCropper):
 * they then stand in the footer band with every other dialog's, not inside the body.
 */
export type DialogFooterSlot = {
  /** False when the dialog has a footer of its own: the content keeps its buttons. */
  isFree: boolean;
  /** Who has the footer; the first that asks gets it. */
  owner: string | null;
  setOwner: React.Dispatch<React.SetStateAction<string | null>>;
  /** The footer element, once it is there. */
  node: HTMLElement | null;
};

/** Null outside a Dialog, and inside every other overlay opened from one. */
export const DialogFooterSlotContext = React.createContext<DialogFooterSlot | null>(null);

/**
 * The footer element of the Dialog around it, to render buttons into with a portal: `undefined` when there is none to
 * use (no Dialog, a footer of its own, someone else's already), `null` while it is on its way, before the first paint.
 */
export function useDialogFooterSlot(): HTMLElement | null | undefined {
  const id = React.useId();
  const slot = React.useContext(DialogFooterSlotContext);
  const isFree = slot?.isFree === true;
  const owner = slot?.owner ?? null;
  const setOwner = slot?.setOwner;
  React.useLayoutEffect(() => {
    if (isFree && owner === null) setOwner?.((now) => now ?? id);
  }, [isFree, owner, setOwner, id]);
  React.useLayoutEffect(() => {
    if (!isFree) return;
    return () => setOwner?.((now) => (now === id ? null : now));
  }, [isFree, setOwner, id]);
  if (!slot || !isFree || (owner !== null && owner !== id)) return undefined;
  return slot.node;
}
