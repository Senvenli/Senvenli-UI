"use client";

import * as React from "react";
import {
  GridList as AriaGridList,
  GridListHeader as AriaGridListHeader,
  GridListItem as AriaGridListItem,
  GridListSection as AriaGridListSection,
  type Key,
  type Selection,
} from "react-aria-components";

import { surfaceRadiusClass, useRadius, type ComponentRadius } from "../defaults";
import { cn } from "../utils";
import { SelectionCheckbox } from "./selection-checkbox";

export type GridListItemProps = {
  id: Key;
  /** A visual at the start: an Avatar, an icon or a thumbnail. */
  leading?: React.ReactNode;
  /** The one primary line ("Ada Lovelace"); also the row's text for typeahead. */
  title: string;
  /**
   * The title's own direction, whatever the page's. A phone number, a code or a file name takes `ltr`, so a right-to-left
   * page keeps its order ("+1 555 010 0199"). Left out, the text decides by its first letter.
   */
  titleDir?: "ltr" | "rtl" | "auto";
  /** The context the reader scans for: item, time, place ("Order 1042 · 10:00 · Berlin"). */
  description?: React.ReactNode;
  /** At the end: a Badge for status, then a subtle icon-button menu. */
  trailing?: React.ReactNode;
  /** Makes the row a link to the record. */
  href?: string;
};

/** `variant="flat"`: whether the rows act, which keeps their hover and selection ground off the text. */
const FlatContext = React.createContext<"raised" | "flat" | "flat-acting">("raised");

const ROW =
  "group/row relative flex min-h-14 items-center gap-ds-150 border-b border-ds-border py-ds-100 text-body text-ds-text outline-hidden last:border-b-0 " +
  "data-[hovered]:bg-ds-surface-hovered data-[selected]:bg-ds-background-selected " +
  "data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused";

/** One row: leading visual, two lines of text, trailing status and actions. */
export function GridListItem({ id, leading, title, titleDir, description, trailing, href }: GridListItemProps) {
  const variant = React.useContext(FlatContext);
  const inset = variant === "raised" ? "px-ds-200" : variant === "flat-acting" || href ? "px-ds-100" : "px-0";
  return (
    <AriaGridListItem
      id={id}
      href={href}
      textValue={title}
      data-slot="list-item"
      // React Aria reports hover only on rows that act (open, link or select): those take the pointer.
      className={({ isHovered }) => cn(ROW, inset, isHovered && "cursor-pointer")}
    >
      {({ selectionMode, selectionBehavior }) => (
        <>
          <span
            aria-hidden
            data-slot="list-item-marker"
            className="absolute inset-y-0 start-0 hidden w-0.5 bg-ds-border-selected group-data-[selected]/row:block"
          />
          {/* A checkbox only where rows are picked as a set; a replace list shows its one row by the marker. */}
          {selectionMode !== "none" && selectionBehavior === "toggle" && <SelectionCheckbox />}
          {leading && <span data-slot="list-item-leading" className="flex shrink-0 items-center">{leading}</span>}
          <span className="flex min-w-0 flex-1 flex-col items-start">
            <bdi dir={titleDir} data-slot="list-item-title" className="max-w-full truncate text-body text-ds-text">{title}</bdi>
            {description && <bdi data-slot="list-item-description" className="max-w-full truncate text-body-small text-ds-text-subtle">{description}</bdi>}
          </span>
          {trailing && <span data-slot="list-item-trailing" className="flex shrink-0 items-center gap-ds-100">{trailing}</span>}
        </>
      )}
    </AriaGridListItem>
  );
}

/** A titled group of rows ("Today"): a small header on `ds-surface-sunken`. */
export function GridListSection({ title, children }: { title: string; children: React.ReactNode }) {
  const variant = React.useContext(FlatContext);
  return (
    <AriaGridListSection data-slot="list-section" aria-label={title}>
      <AriaGridListHeader
        data-slot="list-section-header"
        className={cn(
          "border-b border-ds-border py-ds-075 text-body-small font-medium text-ds-text-subtle",
          variant === "raised" ? "bg-ds-surface-sunken px-ds-200" : variant === "flat-acting" ? "px-ds-100" : "px-0",
        )}
      >
        {title}
      </AriaGridListHeader>
      {children}
    </AriaGridListSection>
  );
}

export type GridListSectionData<T> = { title: string; items: readonly T[] };

export type StackListProps<T = never> = {
  /** Names the list ("Today's deliveries"). */
  "aria-label": string;
  /** GridListItem rows, or ListSections of them; or give `items` (or `sections`) and `renderItem`. */
  children?: React.ReactNode;
  items?: readonly T[];
  /** Grouped rows under small headers ("Today", "Tomorrow"). */
  sections?: readonly GridListSectionData<T>[];
  /** One row's content for `items` / `sections`. */
  renderItem?: (item: T) => GridListItemProps;
  selectionMode?: "none" | "single" | "multiple";
  /**
   * How a press selects. `toggle` (default): each row has a checkbox and a press adds or
   * removes it, for picking a set to act on. `replace`: no checkboxes; a press selects that row in place of
   * the last, and with `single` the arrow keys move the selection, for a list that shows one open record
   * beside it (an inbox's conversation). The selected row keeps its marker either way. With `onAction` as
   * well, a press runs the action and selection needs the keyboard (React Aria's replace rule), so a
   * replace list usually leaves `onAction` out.
   */
  selectionBehavior?: "toggle" | "replace";
  selectedKeys?: "all" | Iterable<Key>;
  defaultSelectedKeys?: "all" | Iterable<Key>;
  onSelectionChange?: (keys: Selection) => void;
  /** Opens the row's record. */
  onAction?: (key: Key) => void;
  /** Shown when there are no rows: an `EmptyState` or a sentence. */
  emptyState?: React.ReactNode;
  /**
   * `raised` (default) is a box of its own; `flat` has no box, only the rules between its rows, for a list that stands
   * right on the page or inside a Card or a Dialog.
   */
  variant?: "raised" | "flat";
  /**
   * The list's corners: `none`, `small`, `medium`, `large` (the design) or `full`, which stops at the largest surface corner.
   * The provider's default otherwise. A `flat` list has no corners.
   */
  radius?: ComponentRadius;
};

/**
 * Records as rows: a leading visual, one primary line and one line of context, trailing status and
 * actions. On `ds-surface-raised` with a raised shadow, 56px minimum rows divided by `ds-border`,
 * sections under small headers. The phone counterpart of Table (use it under 640px) and the default for
 * short feeds.
 */
export function StackList<T = never>({
  "aria-label": label,
  children,
  items,
  sections,
  renderItem,
  selectionMode = "none",
  selectionBehavior = "toggle",
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  onAction,
  emptyState,
  variant = "raised",
  radius: ownRadius,
}: StackListProps<T>) {
  const radius = useRadius(ownRadius);
  const row = (item: T) => {
    const props = renderItem!(item);
    return <GridListItem key={props.id} {...props} />;
  };
  const content =
    renderItem && sections
      ? sections.map((section, index) => (
          <GridListSection key={`${index}-${section.title}`} title={section.title}>
            {section.items.map(row)}
          </GridListSection>
        ))
      : renderItem && items
        ? items.map(row)
        : children;
  const isFlat = variant === "flat";
  const acts = selectionMode !== "none" || Boolean(onAction);
  return (
    <FlatContext.Provider value={isFlat ? (acts ? "flat-acting" : "flat") : "raised"}>
    <AriaGridList
      aria-label={label}
      selectionMode={selectionMode}
      selectionBehavior={selectionBehavior}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onAction={onAction}
      renderEmptyState={emptyState != null && emptyState !== false ? () => <div className="px-ds-300 py-ds-500 text-center text-body text-ds-text-subtle">{emptyState}</div> : undefined}
      data-slot="list"
      data-variant={isFlat ? "flat" : undefined}
      className={cn("flex flex-col outline-hidden", !isFlat && cn("overflow-hidden rounded-ds-large bg-ds-surface-raised shadow-ds-raised", surfaceRadiusClass(radius)))}
    >
      {content}
    </AriaGridList>
    </FlatContext.Provider>
  );
}
