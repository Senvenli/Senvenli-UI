"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "../action/button";
import { Heading, Text } from "../display/typography";
import { Tooltip } from "../overlay/floating";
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

/**
 * The panel's top bar (admin apps): the menu button under 1024px, then the page's title and its
 * actions, which the page passes through `PageHeader`. The shell renders it outside the box that scrolls.
 * Below 640px the actions take their own row, so a search field and a primary button never squeeze the title.
 */
export function PageHeaderBar({ menuLabel, onMenuPress }: PageHeaderBarProps) {
  const slots = React.useContext(PageHeaderContext);
  return (
    <header
      data-slot="page-header-bar"
      className="flex shrink-0 flex-col gap-ds-100 border-b border-ds-border bg-ds-surface px-ds-200 py-ds-100 sm:min-h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-ds-150 sm:px-ds-400"
    >
      <div className="flex min-w-0 flex-1 items-center gap-ds-150 has-[[data-slot=page-header-back-row]]:items-start">
        <span data-slot="page-header-menu" className="flex lg:hidden">
          <Button variant="subtle" iconOnly iconBefore="menu" aria-label={menuLabel} onPress={onMenuPress} />
        </span>
        <div ref={slots?.setTitleNode} data-slot="page-header-title" className="min-w-0 flex-1" />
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

type PageHeaderBaseProps = {
  /** The page's name; the page's one h1. */
  title: React.ReactNode;
  /** One line under the title. */
  description?: React.ReactNode;
  /** The page's actions: filters, a search field, one primary button. */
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

type TitleBlockProps = Omit<PageHeaderBaseProps, "actions"> & {
  breadcrumbs?: readonly BreadcrumbItem[];
  back?: PageHeaderBack;
};

function TitleBlock({ title, description, breadcrumbs, back }: TitleBlockProps) {
  const hasBreadcrumbs = breadcrumbs != null && breadcrumbs.length > 0;
  const text = (
    <div data-slot="page-header-text" className="flex min-w-0 flex-col gap-ds-025">
      {hasBreadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <Heading level={1} size="heading-medium">{title}</Heading>
      {description != null && (
        <Text size="body-small" tone="subtle" elementType="p">{description}</Text>
      )}
    </div>
  );
  // Breadcrumbs win: both would be two links to the same parent.
  if (!back || hasBreadcrumbs) return text;
  // The arrow sits on the title's first line; the description lines up under the title, not under the arrow.
  // arrow-left is a directional icon, so it mirrors in a right-to-left page on its own.
  return (
    <div data-slot="page-header-back-row" className="flex min-w-0 items-start gap-ds-100">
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
      {text}
    </div>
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
  const { title, description, actions } = props;
  // Read loosely: the type forbids both, but untyped callers can still pass both.
  const { breadcrumbs, back } = props as TitleBlockProps;
  const slots = React.useContext(PageHeaderContext);
  useWarnOnce(
    back != null && breadcrumbs != null && breadcrumbs.length > 0,
    "PageHeader: `back` and `breadcrumbs` are both set; breadcrumbs win. Use one way back.",
  );
  const text = <TitleBlock title={title} description={description} breadcrumbs={breadcrumbs} back={back} />;
  if (slots?.titleNode) {
    return (
      <>
        {createPortal(text, slots.titleNode)}
        {actions != null && slots.actionsNode && createPortal(actions, slots.actionsNode)}
      </>
    );
  }
  // Under a provider the header belongs in the bar: on the first commit the bar's regions are not set yet and
  // they arrive in the same layout pass, so nothing paints without it. A provider must always render a
  // PageHeaderBar; without one the header shows nowhere, as with the old slots.
  if (slots) return null;
  return (
    <div data-slot="page-header-inline" className="mb-ds-300 flex flex-col gap-ds-150 sm:flex-row sm:items-center sm:justify-between">
      {text}
      {actions != null && <div data-slot="page-header-inline-actions" className="flex shrink-0 flex-wrap items-center gap-ds-100">{actions}</div>}
    </div>
  );
}
