"use client";

import type { Tone } from "../tone";
import * as React from "react";
import {
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
} from "react-aria-components";

import { surfaceRadiusClass, useRadius } from "../defaults";
import { cn } from "../utils";
import { Button } from "../action/button";
import { CloseButton } from "../action/close-button";
import { IconGlyph, type IconName } from "../display/icon";
import { LAYER } from "../layers";

// Built on React Aria's toast . React Aria
// still exports it as UNSTABLE_*; if that API changes, only this wrapper changes, never a call site.

export type ToastTone = Extract<Tone, "information" | "success" | "danger">;

export type ToastOptions = {
  /** Past tense of what happened: "Order confirmed". */
  title: string;
  /** One line of detail: "ORD-0914 · email sent to the customer". */
  description?: string;
  tone?: ToastTone;
  /** At most one, a link: "Undo" for a reversible delete, "View". The toast closes after it runs. */
  action?: { label: string; onPress: () => void };
  /**
   * Where the action sits: `inline` (default), beside the text; `below-start` or `below-end`, under the title and
   * description, so the text takes the toast's full width (a long message, a long action label, German copy).
   * `below-start` lines the action up with the text, `below-end` puts it at the inline end (mirrored in RTL). The
   * close button stays in the corner either way. The 0.4.8 names still work: `end` is `inline`, `below` is `below-end`.
   */
  actionPlacement?: "inline" | "below-start" | "below-end" | "end" | "below";
  /**
   * Milliseconds; 6000 by default. A `danger` toast stays until dismissed unless one is given; 0 keeps any toast
   * until it is dismissed.
   */
  timeout?: number;
  /**
   * Called once when the toast leaves, for any reason: its time ran out, it was dismissed (its close button
   * or `toast.dismiss`), or its action ran. For work that waits on the toast, such as committing a delete
   * only once its "Undo" can no longer be pressed.
   */
  onClose?: () => void;
};

type ToastContent = Omit<ToastOptions, "timeout" | "onClose"> & {
  /** Set by toast.promise: the toast reads its live state (pending, then the result) from the store below. */
  pendingId?: string;
};

/* ── toast.promise: one toast that turns from "working" into the result, in place ───────────────────────── */

type PromiseState = { status: "pending" | "success" | "danger"; title: string; description?: string };
const promiseStates = new Map<string, PromiseState>();
const promiseListeners = new Set<() => void>();
let promiseCounter = 0;

/** Updates a toast that is still in the queue; one dismissed while it ran stays gone. */
function settlePromiseState(id: string, state: PromiseState) {
  if (!promiseStates.has(id)) return;
  promiseStates.set(id, state);
  promiseListeners.forEach((listener) => listener());
}

function usePromiseState(id: string | undefined): PromiseState | undefined {
  return React.useSyncExternalStore(
    (notify) => {
      promiseListeners.add(notify);
      return () => promiseListeners.delete(notify);
    },
    () => (id ? promiseStates.get(id) : undefined),
    () => (id ? promiseStates.get(id) : undefined),
  );
}

export type ToastPromiseMessages<T> = {
  /** While it runs: "Saving the order…". */
  loading: string;
  /** When it resolves: "Order saved", or from the result. */
  success: string | ((value: T) => string);
  /** When it rejects: "The order was not saved", or from the error. */
  error: string | ((error: unknown) => string);
  /** One line of detail under the title, kept through the change. */
  description?: string;
};

/** The app's words for a result; a message function that throws is reported and gives nothing. */
function messageFor<A>(message: string | ((arg: A) => string), arg: A): string | undefined {
  if (typeof message !== "function") return message;
  try {
    return message(arg);
  } catch (error) {
    console.error("toast.promise: a message function threw.", error);
    return undefined;
  }
}

/** One queue for the page: three toasts at most on screen, the rest wait their turn. */
const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });

const DEFAULT_TIMEOUT = 6000;

function show(options: ToastOptions): string {
  const { timeout, onClose, ...content } = options;
  const tone = content.tone ?? "information";
  const stays = tone === "danger" && timeout === undefined;
  // React Aria's queue calls onClose once, as the toast is closed (by its timer, a dismiss or the action).
  return queue.add({ ...content, tone }, { ...(stays || timeout === 0 ? {} : { timeout: timeout ?? DEFAULT_TIMEOUT }), onClose });
}

type ToastShortcut = (title: string, options?: Omit<ToastOptions, "title" | "tone">) => string;

/**
 * One toast for a task that takes a moment: a spinner with `loading` while the promise runs, then, in place, the
 * success or the error. A success closes after the usual time, paused while the toasts are hovered or focused; an
 * error stays until dismissed. Returns the same promise, so the caller can still await it; a `work` function that
 * throws counts as rejected.
 */
function showPromise<T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>): Promise<T> {
  const id = `toast-promise-${++promiseCounter}`;
  const description = messages.description;
  promiseStates.set(id, { status: "pending", title: messages.loading, description });
  const key = queue.add(
    { title: messages.loading, description, tone: "information", pendingId: id },
    { onClose: () => void promiseStates.delete(id) },
  );
  let promise: Promise<T>;
  try {
    promise = typeof work === "function" ? work() : work;
  } catch (error) {
    promise = Promise.reject(error);
  }
  promise.then(
    (value) => {
      const title = messageFor(messages.success, value);
      // Nothing to say about a success: the toast goes rather than spin on. ToastItem times the close.
      if (title === undefined) queue.close(key);
      else settlePromiseState(id, { status: "success", title, description });
    },
    (error: unknown) => {
      // A failure is never dropped: without its own words the toast turns red over the loading ones.
      settlePromiseState(id, { status: "danger", title: messageFor(messages.error, error) ?? messages.loading, description });
    },
  );
  return promise;
}

/**
 * Shows a toast from anywhere (an event handler, a mutation callback), with no hook or provider to reach:
 * `toast("Saved")`, `toast.success("Order confirmed", { action })`, `toast.danger("Photo
 * upload failed")`. Returns the toast's key for `toast.dismiss(key)`.
 */
export const toast: ((titleOrOptions: string | ToastOptions) => string) & {
  success: ToastShortcut;
  danger: ToastShortcut;
  information: ToastShortcut;
  /** A toast that follows a promise: `toast.promise(save(), { loading, success, error })`. */
  promise: <T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>) => Promise<T>;
  dismiss: (key: string) => void;
} = Object.assign((titleOrOptions: string | ToastOptions) => show(typeof titleOrOptions === "string" ? { title: titleOrOptions } : titleOrOptions), {
  success: ((title, options) => show({ ...options, title, tone: "success" })) as ToastShortcut,
  danger: ((title, options) => show({ ...options, title, tone: "danger" })) as ToastShortcut,
  information: ((title, options) => show({ ...options, title, tone: "information" })) as ToastShortcut,
  promise: showPromise,
  dismiss: (key: string) => queue.close(key),
});

/** Test isolation only (not exported from the package): close every toast. */
export function clearToastsForTests() {
  for (const item of [...queue.visibleToasts]) queue.close(item.key);
  // Waiting toasts become visible as others close; drain until none is left.
  for (let i = 0; i < 50 && queue.visibleToasts.length; i++) for (const item of [...queue.visibleToasts]) queue.close(item.key);
}

const ICON: Record<ToastTone, { name: IconName; className: string }> = {
  success: { name: "circle-check", className: "text-ds-icon-success" },
  danger: { name: "circle-x", className: "text-ds-icon-danger" },
  information: { name: "info", className: "text-ds-icon-information" },
};

/** Set by the first Toaster in a tree; a second one there (a nested provider) renders nothing. */
const ToasterMountedContext = React.createContext(false);

/**
 * One region per page across trees too (two React roots, a standalone Toaster beside the provider): of the
 * Toasters that would render, the first mounted owns the queue and the others render nothing, or every toast
 * would show twice. When the owner unmounts, the next one in mount order takes over.
 */
const candidates: symbol[] = [];
const ownerListeners = new Set<() => void>();
function useRegionOwner(enabled: boolean) {
  const [me] = React.useState(() => Symbol("toaster"));
  React.useEffect(() => {
    if (!enabled) return;
    candidates.push(me);
    ownerListeners.forEach((listener) => listener());
    return () => {
      candidates.splice(candidates.indexOf(me), 1);
      ownerListeners.forEach((listener) => listener());
    };
  }, [me, enabled]);
  return React.useSyncExternalStore(
    (notify) => {
      ownerListeners.add(notify);
      return () => ownerListeners.delete(notify);
    },
    () => candidates[0] === me,
    () => false,
  );
}

/**
 * The toast region: bottom-right (bottom-centre on phones), clear of the home indicator and of a shown
 * floating banner (`--ds-floating-banner-offset`, as the Fab) and of an open Drawer's footer
 * (`--ds-drawer-footer-offset`). DesignSystemProvider mounts it, so apps add
 * nothing; on its own it is for pages without the provider. Toasts pause while the region is hovered or
 * focused; F6 reaches it from the keyboard. It renders only while a toast is showing.
 */
export function Toaster() {
  const mounted = React.useContext(ToasterMountedContext);
  // A Toaster under one that is already mounted never renders, so it never claims the queue either.
  const owns = useRegionOwner(!mounted);
  // The region exists only while a toast is on screen: React Aria's region registers a page-wide landmark
  // listener (F6), which a page with no toasts should not carry.
  const showing = React.useSyncExternalStore(
    (notify) => queue.subscribe(notify),
    () => queue.visibleToasts.length > 0,
    () => false,
  );
  if (!owns || !showing) return null;
  return (
    <AriaToastRegion
      queue={queue}
      data-slot="toast-region"
      className={cn(
        LAYER.toast,
        "fixed flex flex-col-reverse gap-ds-100 outline-hidden",
        "bottom-[max(calc(var(--ds-space-200)+env(safe-area-inset-bottom,0px)),calc(var(--ds-floating-banner-offset,0px)+var(--ds-space-150)),calc(var(--ds-drawer-footer-offset,0px)+var(--ds-space-150)))]",
        "inset-x-ds-200 items-center sm:inset-x-auto sm:end-ds-300 sm:items-end",
        "sm:bottom-[max(calc(var(--ds-space-300)+env(safe-area-inset-bottom,0px)),calc(var(--ds-floating-banner-offset,0px)+var(--ds-space-150)),calc(var(--ds-drawer-footer-offset,0px)+var(--ds-space-150)))]",
      )}
    >
      {({ toast: item }) => <ToastItem item={item} />}
    </AriaToastRegion>
  );
}


// The 0.4.8 names (`end`, `below`) map onto the current ones.
const PLACEMENT = { inline: "inline", "below-start": "below-start", "below-end": "below-end", end: "inline", below: "below-end" } as const;

type QueuedToast = Parameters<typeof AriaToast>[0]["toast"] & { content: ToastContent; key: string };

/**
 * Closes a toast.promise success after the usual time. React Aria starts a toast's timer when it appears, before the
 * result is known, so this one is kept here, with the same pauses: while the region is hovered or holds focus.
 */
function useCloseAfterSuccess(toastRef: React.RefObject<HTMLElement | null>, key: string, active: boolean) {
  React.useEffect(() => {
    const region = toastRef.current?.closest<HTMLElement>("[data-slot='toast-region']");
    if (!active || !region) return;
    let hovered = region.matches(":hover");
    let focused = region.contains(document.activeElement);
    let remaining = DEFAULT_TIMEOUT;
    let started = 0;
    let timer: number | undefined;
    const update = () => {
      if (hovered || focused) {
        if (timer === undefined) return;
        window.clearTimeout(timer);
        timer = undefined;
        remaining -= Date.now() - started;
      } else if (timer === undefined) {
        started = Date.now();
        timer = window.setTimeout(() => queue.close(key), Math.max(0, remaining));
      }
    };
    // A touch is not a hover, as in React Aria.
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      update();
    };
    const onLeave = () => {
      hovered = false;
      update();
    };
    const onFocusIn = () => {
      focused = true;
      update();
    };
    const onFocusOut = (event: FocusEvent) => {
      focused = region.contains(event.relatedTarget as Node | null);
      update();
    };
    region.addEventListener("pointerenter", onEnter);
    region.addEventListener("pointerleave", onLeave);
    region.addEventListener("focusin", onFocusIn);
    region.addEventListener("focusout", onFocusOut);
    update();
    return () => {
      window.clearTimeout(timer);
      region.removeEventListener("pointerenter", onEnter);
      region.removeEventListener("pointerleave", onLeave);
      region.removeEventListener("focusin", onFocusIn);
      region.removeEventListener("focusout", onFocusOut);
    };
  }, [toastRef, key, active]);
}

/** One toast; a toast.promise toast reads its live state and turns its spinner into the result in place. */
function ToastItem({ item }: { item: QueuedToast }) {
  const live = usePromiseState(item.content.pendingId);
  const pending = live?.status === "pending";
  const toastRef = React.useRef<HTMLDivElement>(null);
  useCloseAfterSuccess(toastRef, item.key, live?.status === "success");
  const tone: ToastTone = live ? (live.status === "pending" ? "information" : live.status) : (item.content.tone ?? "information");
  const title = live?.title ?? item.content.title;
  const description = live?.description ?? item.content.description;
  // Toasts follow the provider's radius (the region is mounted by DesignSystemProvider, inside its defaults).
  const radius = useRadius(undefined);
  const placement = PLACEMENT[item.content.actionPlacement ?? "inline"];
  const content = (
    <AriaToastContent data-slot="toast-content" className="flex min-w-0 flex-1 flex-col gap-ds-025">
      <Text slot="title" data-slot="toast-title" className="text-body-strong">{title}</Text>
      {description && (
        <Text slot="description" data-slot="toast-description" className="text-body-small text-ds-text-subtle">{description}</Text>
      )}
      {/* The result of a toast.promise is said too: the region only announces a toast when it arrives. */}
      {live && !pending && (
        <span role="status" className="sr-only">
          {title}
        </span>
      )}
    </AriaToastContent>
  );
  const action = item.content.action && (
    <Button
      variant="link"
      size="small"
      data-slot="toast-action"
      onPress={() => {
        item.content.action!.onPress();
        queue.close(item.key);
      }}
    >
      {item.content.action.label}
    </Button>
  );
  return (
    <AriaToast
      ref={toastRef}
      toast={item}
      data-slot="toast"
      data-tone={tone}
      data-pending={pending || undefined}
      className={cn(
        "flex w-full max-w-90 items-start gap-ds-150 rounded-ds-large bg-ds-surface-overlay p-ds-150 text-ds-text shadow-ds-overlay outline-hidden",
        "data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused",
        // Close, and an inline action, are centred on the title's first line like the icon: a button is taller than a
        // line, so it gives back the difference above and below (a title-only toast is then one line tall).
        "[&>[data-slot=toast-close]]:-my-[calc((var(--ds-size-control-compact)-1lh)/2)]",
        "[&>[data-slot=toast-action]]:-my-[calc((var(--ds-size-control-compact)-1lh)/2)]",
        // Enters from below in ds-duration-medium with the enter easing (@starting-style: no keyframes needed).
        "transition-[opacity,translate] duration-(--ds-duration-medium) ease-ds-enter starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none",
        surfaceRadiusClass(radius),
      )}
    >
      {pending ? (
        <span aria-hidden data-slot="toast-spinner" className="mt-0.5 size-5 shrink-0 animate-spin rounded-ds-full border-2 border-ds-icon-subtle border-e-transparent motion-reduce:animate-none" />
      ) : (
        // Keyed by tone, so a toast.promise result pops in where the spinner was (no pop under reduced motion).
        <IconGlyph
          key={tone}
          name={ICON[tone].name}
          data-slot="toast-icon"
          className={cn("mt-0.5 size-5 shrink-0 transition-[scale,opacity] duration-(--ds-duration-medium) ease-ds-enter starting:scale-50 starting:opacity-0 motion-reduce:transition-none", ICON[tone].className)}
        />
      )}
      {action && placement !== "inline" ? (
        // The text takes the full width; the action goes under it, at the inline end or lined up with the text (the
        // row gives back the link button's inline padding, so the label starts where the title does).
        <div data-slot="toast-body" className="flex min-w-0 flex-1 flex-col gap-ds-100">
          {content}
          <div data-slot="toast-actions" className={cn("flex", placement === "below-start" ? "-ms-ds-100 justify-start" : "justify-end")}>
            {action}
          </div>
        </div>
      ) : (
        <>
          {content}
          {action}
        </>
      )}
      <CloseButton data-slot="toast-close" onPress={() => queue.close(item.key)} />
    </AriaToast>
  );
}

/** For DesignSystemProvider: the region once, then the app, which can no longer mount a second one. */
export function ToasterRoot({ children }: { children: React.ReactNode }) {
  const mounted = React.useContext(ToasterMountedContext);
  return (
    <ToasterMountedContext.Provider value>
      {children}
      {!mounted && <ToasterRegionOnly />}
    </ToasterMountedContext.Provider>
  );
}

function ToasterRegionOnly() {
  return (
    <ToasterMountedContext.Provider value={false}>
      <Toaster />
    </ToasterMountedContext.Provider>
  );
}
