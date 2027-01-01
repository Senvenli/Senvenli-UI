"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useLocale } from "react-aria-components";

import { Button, type ButtonProps } from "../action/button";
import type { IconName } from "../display/icon";
import { Heading, Text } from "../display/typography";
import { moreActionsLabel } from "../i18n";
import { Menu, type MenuItemDef, Tooltip } from "../overlay/floating";
import { dataAttributes, useNarrow, type DataAttributes } from "../overlay/overlay-base";
import { Breadcrumbs, type BreadcrumbItem } from "./breadcrumbs";

type Slots = {
  titleNode: HTMLElement | null;
  actionsNode: HTMLElement | null;
  setTitleNode: (node: HTMLElement | null) => void;
  setActionsNode: (node: HTMLElement | null) => void;
};

const PageHeaderContext = React.createContext<Slots | null>(null);

/**
 * Owns the bar's two regions. It sits above both the bar and the page, because the shell renders them as
 * siblings: the bar outside the scrolling box (so content never runs under it) and the page inside it.
 */
export function PageHeaderProvider({ children }: { children: React.ReactNode }) {
  const [titleNode, setTitleNode] = React.useState<HTMLElement | null>(null);
  const [actionsNode, setActionsNode] = React.useState<HTMLElement | null>(null);
  const value = React.useMemo(() => ({ titleNode, actionsNode, setTitleNode, setActionsNode }), [titleNode, actionsNode]);
  return <PageHeaderContext.Provider value={value}>{children}</PageHeaderContext.Provider>;
}

export type PageHeaderBarProps = {
  /** The menu button's name ("Open menu"); it opens the Sidebar, which is a panel under 1024px. */
  menuLabel: string;
  onMenuPress: () => void;
};

/** A box as tall as the title's first line, its button centred on it: the button may be taller, the row stays the title's. */
const FIRST_LINE = "text-heading-medium sm:h-[1lh] sm:items-center";
/** The same for the menu button, on a page with `back` only. */
const MENU_FIRST_LINE =
  "sm:group-has-[[data-slot=page-header-back-row]]/start:text-heading-medium sm:group-has-[[data-slot=page-header-back-row]]/start:h-[1lh] " +
  "sm:group-has-[[data-slot=page-header-back-row]]/start:items-center";

/** The title below 640px: beside a back arrow it and the line under it are one line each, with the arrow centred. */
const PHONE_TITLE =
  "max-sm:[&_[data-slot=page-header-back-row]]:items-center max-sm:[&_[data-slot=page-header-back-row]_[data-slot=heading]]:truncate " +
  "max-sm:[&_[data-slot=page-header-back-row]_[data-slot=page-header-text]>[data-slot=text]]:truncate " +
  "max-sm:[&_[data-phone-description=hidden]>[data-slot=text]]:hidden";

/**
 * The bar below 640px on a page without `back`: the menu button and the actions in the first row, the title in a row of
 * its own under them, from the page's edge. The menu button and the title share a box on wider screens; here it is
 * `contents`, so each finds its own row.
 */
const PHONE_MENU_PAGE =
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))]:flex-row max-sm:[&:not(:has([data-slot=page-header-back-row]))]:flex-wrap " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))]:items-center " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))>[data-slot=page-header-start]]:contents " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))_[data-slot=page-header-title]]:order-1 " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))_[data-slot=page-header-title]]:basis-full " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))>[data-slot=page-header-actions]]:ms-auto " +
  "max-sm:[&:not(:has([data-slot=page-header-back-row]))>[data-slot=page-header-actions]]:shrink";

/**
 * The bar below 640px when everything shares one row: the title keeps 8rem at least. A long status (or 200% text) that
 * would take that too moves to a row of its own, with the actions, at the end.
 */
const PHONE_ONE_ROW =
  "max-sm:has-[[data-one-row]]:flex-wrap max-sm:has-[[data-one-row]]:[&>[data-slot=page-header-start]]:basis-32 " +
  "max-sm:has-[[data-one-row]]:[&>[data-slot=page-header-actions]]:ms-auto " +
  "max-sm:has-[[data-one-row]]:[&>[data-slot=page-header-actions]]:min-w-0 max-sm:has-[[data-one-row]]:[&>[data-slot=page-header-actions]]:shrink";

/**
 * The panel's top bar (admin apps): the menu button under 1024px, then the page's title and its
 * actions, which the page passes through `PageHeader`. The shell renders it outside the box that scrolls.
 * Below 640px a page with `back` is one row without the menu button, which is on the page the back link leads to: the back
 * link, the title and the line under it (each cut to one line), then `status` and the actions given as data; `actions`
 * keeps a row of its own there. A page without `back` has two: the menu button and the actions, then the title and the
 * whole line under it from the page's edge.
 */
export function PageHeaderBar({ menuLabel, onMenuPress }: PageHeaderBarProps) {
  const slots = React.useContext(PageHeaderContext);
  return (
    <header
      data-slot="page-header-bar"
      className={`flex shrink-0 flex-col gap-ds-100 border-b border-ds-border bg-ds-surface px-ds-200 py-ds-100 sm:min-h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-ds-150 sm:px-ds-400 has-[[data-one-row]]:flex-row has-[[data-one-row]]:items-center ${PHONE_ONE_ROW} ${PHONE_MENU_PAGE}`}
    >
      <div data-slot="page-header-start" className="group/start flex min-w-0 flex-1 items-center gap-ds-150 sm:has-[[data-slot=page-header-back-row]]:items-start">
        <span data-slot="page-header-menu" className={`flex max-sm:group-has-[[data-slot=page-header-back-row]]/start:hidden lg:hidden ${MENU_FIRST_LINE}`}>
          <Button variant="subtle" iconOnly iconBefore="menu" aria-label={menuLabel} onPress={onMenuPress} />
        </span>
        <div ref={slots?.setTitleNode} data-slot="page-header-title" className={`min-w-0 flex-1 ${PHONE_TITLE}`} />
      </div>
      {/* Hidden while empty, so a page without actions pays no gap for them. */}
      <div
        ref={slots?.setActionsNode}
        data-slot="page-header-actions"
        className="flex shrink-0 flex-wrap items-center gap-ds-100 empty:hidden sm:flex-nowrap sm:justify-end"
      />
    </header>
  );
}

/** A detail page's way back to its list: an icon-only link before the title. */
export type PageHeaderBack = {
  /** Where back goes. Always a real link, so a new tab, a middle click or a deep-linked page still has a way back. */
  href: string;
  /** The link's name and its tooltip: where it goes ("Back to Vehicles"). */
  label: string;
  /**
   * Replaces a plain click's navigation (history back). The app owns the press then: a router's link
   * handling and its navigation guards no longer see it. `href` still serves new tabs and middle clicks.
   */
  onPress?: () => void;
};

/** One choice of an action that offers several ("CSV", "Excel"). */
export type PageHeaderActionItem = { id: string; label: string; icon?: IconName; isDisabled?: boolean };

/**
 * One of the page's actions, as data, so the header can show it as a button, an icon or a menu item. It does one thing:
 * `onPress`, `href` or `items`. `data-*` attributes go to its button (an action behind the three dots has none).
 */
export type PageHeaderAction = {
  /** Unique among the page's actions. */
  id: string;
  /** The verb ("Add customer"): the button's text, and the icon's name in the bar on phones. */
  label: string;
  /** Before the label; in the bar on phones it stands for the action. */
  icon: IconName;
  isDisabled?: boolean;
  /** The button shows a spinner and ignores presses; behind the three dots the item is disabled. */
  isPending?: boolean;
  /** Leaves the action out of the bar on phones (below 640px), for one the page itself shows there: a link to another page. */
  hideOnPhone?: boolean;
  /**
   * The button on screen that stands for the action: its own, or the three dots. Give it to a Dialog's
   * `returnFocusRef` when the action opens one, so focus comes back to it.
   */
  buttonRef?: React.Ref<HTMLElement>;
} & DataAttributes &
  (
    | { onPress: () => void; href?: never; items?: never; onAction?: never }
    | { /** Where it goes; the action is a link then. */ href: string; onPress?: never; items?: never; onAction?: never }
    | {
        /** The action opens a menu of these; behind the three dots, a submenu. */
        items: readonly PageHeaderActionItem[];
        /** Receives the chosen item's `id`. */
        onAction: (itemId: string) => void;
        onPress?: never;
        href?: never;
      }
  );

type PageHeaderBaseProps = {
  /** The page's name; the page's one h1. */
  title: React.ReactNode;
  /** One line under the title. */
  description?: React.ReactNode;
  /**
   * The line under the title in the bar on phones (below 640px). `line` (default) shows it: beside a back link cut to one
   * line, otherwise whole. `hidden` leaves it out, for screen readers too.
   */
  phoneDescription?: "line" | "hidden";
  /** The page's one main action, at the end. In the bar on phones it is an icon button that keeps its name. */
  primaryAction?: PageHeaderAction;
  /** The other actions, before the main one. In the bar on phones: one is an icon button, two or more are a menu behind three dots. */
  secondaryActions?: readonly PageHeaderAction[];
  /** The name of the three-dots button; "More actions" in the page's language by default. */
  actionsLabel?: string;
  /**
   * Short text about the page's state, before the actions ("Saved"), or "Could not save" with a Retry button. It is never
   * cut: in the bar on phones what leaves the title too little room goes under it, and wraps only when that row is full.
   * Announcing a change is the app's (`role="status"`).
   */
  status?: React.ReactNode;
  /**
   * Anything else the header holds: filters, a search field. In the bar on phones, on a page with `back`, it makes a row
   * of its own with the actions above in it; without it everything shares the title's row.
   */
  actions?: React.ReactNode;
};

export type PageHeaderProps = PageHeaderBaseProps &
  (
    | {
        /** Where the page sits, above the title (a deep hierarchy). Use `back` or breadcrumbs, not both. */
        breadcrumbs?: readonly BreadcrumbItem[];
        back?: never;
      }
    | {
        /** A link back, before the title (a detail page under its list). Use `back` or breadcrumbs, not both. */
        back: PageHeaderBack;
        breadcrumbs?: never;
      }
  );

type TitleBlockProps = Pick<PageHeaderBaseProps, "title" | "description" | "phoneDescription"> & {
  breadcrumbs?: readonly BreadcrumbItem[];
  back?: PageHeaderBack;
};

function TitleBlock({ title, description, phoneDescription, breadcrumbs, back }: TitleBlockProps) {
  const hasBreadcrumbs = breadcrumbs != null && breadcrumbs.length > 0;
  const text = (
    <div data-slot="page-header-text" data-phone-description={phoneDescription === "hidden" ? "hidden" : undefined} className="flex min-w-0 flex-col gap-ds-025">
      {hasBreadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <Heading level={1} size="heading-medium">{title}</Heading>
      {description != null && (
        <Text size="body-small" tone="subtle" elementType="p">{description}</Text>
      )}
    </div>
  );
  // Breadcrumbs win: both would be two links to the same parent.
  if (!back || hasBreadcrumbs) return text;
  // The arrow and the title's first line share one middle; the description lines up under the title, not under the arrow.
  // arrow-left is a directional icon, so it mirrors in a right-to-left page on its own.
  return (
    <div data-slot="page-header-back-row" className="flex min-w-0 items-start gap-ds-100">
      <span className={`flex shrink-0 ${FIRST_LINE}`}>
        <Tooltip content={back.label}>
          <Button
            href={back.href}
            variant="subtle"
            size="small"
            iconOnly
            iconBefore="arrow-left"
            aria-label={back.label}
            onPress={back.onPress}
          />
        </Tooltip>
      </span>
      {text}
    </div>
  );
}

function setRef(ref: React.Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/** One action as a button, a link or a button with a menu; `compact` shows only its icon. */
function ActionButton({ action, isPrimary = false, compact }: { action: PageHeaderAction; isPrimary?: boolean; compact: boolean }) {
  const { label, icon, isDisabled, isPending, buttonRef, onPress, href, items, onAction } = action;
  const face = compact ? { iconOnly: true, "aria-label": label } : { iconAfter: items ? "chevron-down" : undefined, children: label };
  // One object for a press, a link and an icon button, whose props are separate types.
  const props = {
    ...dataAttributes(action),
    ...face,
    iconBefore: icon,
    variant: isPrimary ? "primary" : "default",
    isDisabled,
    ...(href === undefined ? { isPending, onPress } : { href }),
    "data-slot": isPrimary ? "page-header-primary-action" : "page-header-secondary-action",
  } as unknown as ButtonProps;
  const button = <Button {...props} ref={(node) => setRef(buttonRef, node)} />;
  if (items) return <Menu trigger={button} items={items} onAction={(item) => onAction?.(String(item))} />;
  return compact ? <Tooltip content={label}>{button}</Tooltip> : button;
}

/** Two or more secondary actions on a phone: one menu behind three dots. */
function MoreActions({ actions, label }: { actions: readonly PageHeaderAction[]; label: string }) {
  const run = new Map<string, () => void>();
  const entries = actions.map((action): MenuItemDef => {
    const { id, label: text, icon, onPress, href, items, onAction } = action;
    if (onPress) run.set(id, onPress);
    return {
      id, label: text, icon, href, isDisabled: Boolean(action.isDisabled || action.isPending),
      // The menu reports one id: a choice carries its action's, so two actions may offer the same choice.
      children: items?.map((item) => {
        const key = JSON.stringify([id, item.id]);
        run.set(key, () => onAction?.(item.id));
        return { ...item, id: key };
      }),
    };
  });
  return (
    <Menu
      items={entries}
      onAction={(id) => run.get(String(id))?.()}
      trigger={
        <Button
          iconOnly
          iconBefore="ellipsis-vertical"
          aria-label={label}
          data-slot="page-header-more"
          ref={(node) => actions.forEach((action) => setRef(action.buttonRef, node))}
        />
      }
    />
  );
}

type ActionSetProps = Pick<PageHeaderBaseProps, "primaryAction" | "secondaryActions" | "actionsLabel" | "status"> & {
  /** In the bar on a phone: icons, and a menu for two or more secondary actions. */
  compact: boolean;
};

/** The status and the actions given as data. One version is rendered at a time, never a hidden second one. */
function ActionSet({ primaryAction, secondaryActions = [], actionsLabel, status, compact }: ActionSetProps) {
  const { locale } = useLocale();
  return (
    <>
      {status != null && (
        <div data-slot="page-header-status" className={compact ? "flex min-w-0 flex-wrap items-center justify-end gap-x-ds-100 gap-y-ds-050" : "min-w-0"}>{status}</div>
      )}
      {compact && secondaryActions.length > 1 ? (
        <MoreActions actions={secondaryActions} label={actionsLabel ?? moreActionsLabel(locale)} />
      ) : (
        secondaryActions.map((action) => <ActionButton key={action.id} action={action} compact={compact} />)
      )}
      {primaryAction && <ActionButton action={primaryAction} isPrimary compact={compact} />}
    </>
  );
}

/** A dev warning, once per mount. */
function useWarnOnce(condition: boolean, message: string) {
  const warned = React.useRef(false);
  React.useEffect(() => {
    if (!condition || warned.current) return;
    warned.current = true;
    console.warn(message);
  }, [condition, message]);
}

/**
 * A panel page's header: the page says what it is and what it can do, and the
 * shell's `PageHeaderBar` shows it, outside the scrolling content. Outside a `PageHeaderProvider` (a page
 * rendered on its own, a test), it renders in place, so such a page keeps its title. A provider must always
 * render a bar.
 */
export function PageHeader(props: PageHeaderProps) {
  const { title, description, phoneDescription, actions, primaryAction, secondaryActions, actionsLabel, status } = props;
  // Read loosely: the type forbids both, but untyped callers can still pass both.
  const { breadcrumbs, back } = props as TitleBlockProps;
  const slots = React.useContext(PageHeaderContext);
  const narrow = useNarrow();
  useWarnOnce(
    back != null && breadcrumbs != null && breadcrumbs.length > 0,
    "PageHeader: `back` and `breadcrumbs` are both set; breadcrumbs win. Use one way back.",
  );
  const text = <TitleBlock title={title} description={description} phoneDescription={phoneDescription} breadcrumbs={breadcrumbs} back={back} />;
  const compact = narrow && slots != null;
  const isShown = (action: PageHeaderAction) => !(compact && action.hideOnPhone);
  const main = primaryAction && isShown(primaryAction) ? primaryAction : undefined;
  const others = secondaryActions?.filter(isShown) ?? [];
  const hasSet = main != null || others.length > 0 || status != null;
  const set = <ActionSet primaryAction={main} secondaryActions={others} actionsLabel={actionsLabel} status={status} compact={compact} />;
  if (slots?.titleNode) {
    return (
      <>
        {createPortal(text, slots.titleNode)}
        {actions != null && slots.actionsNode && createPortal(actions, slots.actionsNode)}
        {hasSet && slots.actionsNode && createPortal(
          <div data-slot="page-header-action-set" data-one-row={actions == null || undefined} className="flex min-w-0 items-center gap-ds-100">{set}</div>,
          slots.actionsNode,
        )}
      </>
    );
  }
  // Under a provider the header belongs in the bar: on the first commit the bar's regions are not set yet and
  // they arrive in the same layout pass, so nothing paints without it. A provider must always render a
  // PageHeaderBar; without one the header shows nowhere, as with the old slots.
  if (slots) return null;
  return (
    <div data-slot="page-header-inline" className="mb-ds-300 flex flex-col gap-ds-150 sm:flex-row sm:items-center sm:justify-between sm:has-[[data-slot=page-header-back-row]]:min-h-ds-control-compact">
      {text}
      {(actions != null || hasSet) && (
        <div data-slot="page-header-inline-actions" className="flex shrink-0 flex-wrap items-center gap-ds-100">
          {actions}
          {hasSet && set}
        </div>
      )}
    </div>
  );
}
