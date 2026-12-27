"use client";

import * as React from "react";
import {
  SelectionIndicator,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabListStateContext,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type Key,
} from "react-aria-components";

import { cn } from "../utils";
import { MotionScope, radiusClass, useComponentDefaults, useRadius, type ComponentRadius, type ComponentSize, type WithMotion } from "../defaults";
import { Badge } from "../display/badge";

export type TabItem = {
  id: Key;
  /** A noun, one or two words ("Orders"). */
  label: string;
  /** A count after the label (a Badge), e.g. open damage records. */
  count?: number;
  isDisabled?: boolean;
  /** The tab's accessible name when the label is not enough ("Revenue, locked"); see Tab `aria-label`. */
  "aria-label"?: string;
  panel: React.ReactNode;
};

export type TabsProps = {
  /**
   * Two to six tabs as data. Leave it out and compose `TabList`, `Tab` and `TabPanel` as children instead,
   * for a tab with an icon, a panel built elsewhere, or tabs rendered from your own components.
   */
  items?: readonly TabItem[];
  /** With no `items`: a `TabList` of `Tab`s followed by one `TabPanel` per tab, matched by `id`. */
  children?: React.ReactNode;
  selectedKey?: Key;
  defaultSelectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  /** Names the tab list when no heading above it does (with `items`; on `TabList` otherwise). */
  "aria-label"?: string;
  /** `underline` (default): a line under the selected tab; `pills`: a filled tab; `outline`: a framed tab. */
  variant?: TabsVariant;
  /** `horizontal` (default), or `vertical`: the tabs in a column beside the panels (settings pages). */
  orientation?: "horizontal" | "vertical";
  /** `small`, `medium` (default) or `large`; the provider default otherwise. */
  size?: ComponentSize;
  /**
   * The boxed tabs' corners (`pills`, `outline`): `none`, `small`, `medium` (the design), `large` or `full`, for the
   * tab and its sliding fill or frame. `underline` has no box to shape. The provider's default otherwise.
   */
  radius?: ComponentRadius;
  /**
   * Where the tabs sit in a horizontal row: `start` (default) or `center` (as MUI `centered`, Mantine `justify`). The
   * row and its rule stay full width; only the tabs move. A row with more tabs than fit starts at the start edge and
   * scrolls, so nothing is cut off. Vertical tabs ignore it. On `TabList` when composing.
   */
  justify?: TabsJustify;
};

export type TabsJustify = "start" | "center";

export type TabsVariant = "underline" | "pills" | "outline";

export type TabListProps = {
  /** `Tab` elements. */
  children: React.ReactNode;
  /** `start` (default) or `center`: where the tabs sit in a horizontal row; see Tabs `justify`. */
  justify?: TabsJustify;
  /** Names the tab list when no heading above it does. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export type TabProps = {
  /** Matches the `TabPanel` with the same `id`. */
  id: Key;
  /** The label: a noun, one or two words, optionally with an Icon before it. */
  children: React.ReactNode;
  /** A count after the label (a Badge); hidden at 0. */
  count?: number;
  isDisabled?: boolean;
  /**
   * The tab's accessible name when its visible label is not enough, e.g. "Revenue, locked" on a tab the user cannot
   * open yet. Left out, the label (and count) name it.
   */
  "aria-label"?: string;
};

export type TabPanelProps = {
  /** Matches the `Tab` with the same `id`. */
  id: Key;
  children: React.ReactNode;
};

/** The selected tab's 2px underline (never colour alone); React Aria slides it to the next tab (no slide under reduced motion). */
const SLIDE = "transition-[translate,width,height] duration-(--ds-duration-medium) ease-ds-standard motion-reduce:transition-none";
const FILL = "absolute inset-0 -z-10 rounded-ds-control-medium bg-ds-background-neutral";
const FRAME = "absolute inset-0 -z-10 rounded-ds-control-medium inset-ring-1 inset-ring-ds-border-bold";

/** The selected mark, which React Aria slides to the next tab: a line, a fill or a frame (never colour alone). */
const TAB_INDICATOR: Record<TabsVariant, Record<TabsOrientation, string>> = {
  underline: {
    horizontal: `absolute inset-x-0 -bottom-px h-0.5 rounded-t-ds-small bg-ds-border-selected ${SLIDE}`,
    vertical: `absolute inset-y-0 -end-px w-0.5 rounded-s-ds-small bg-ds-border-selected ${SLIDE}`,
  },
  pills: { horizontal: `${FILL} ${SLIDE}`, vertical: `${FILL} ${SLIDE}` },
  outline: { horizontal: `${FRAME} ${SLIDE}`, vertical: `${FRAME} ${SLIDE}` },
};

/** The row (or column) of tabs per variant: a rule along it for `underline`, nothing for the boxed ones. */
const TAB_LIST: Record<TabsVariant, Record<TabsOrientation, string>> = {
  underline: {
    horizontal: "flex gap-ds-300 overflow-x-auto border-b border-ds-border",
    vertical: "flex w-48 shrink-0 flex-col gap-ds-050 border-e border-ds-border pe-ds-200",
  },
  pills: { horizontal: "flex gap-ds-050 overflow-x-auto", vertical: "flex w-48 shrink-0 flex-col gap-ds-050" },
  outline: { horizontal: "flex gap-ds-050 overflow-x-auto", vertical: "flex w-48 shrink-0 flex-col gap-ds-050" },
};

/** Tab height and type per size; the boxed variants (pills, outline) add inline padding. */
const TAB_SIZE: Record<ComponentSize, string> = { small: "h-8 text-body-small", medium: "h-10", large: "h-12 text-body-large" };
const TAB_BOXED: Record<ComponentSize, string> = { small: "px-ds-100", medium: "px-ds-150", large: "px-ds-200" };

type TabsOrientation = "horizontal" | "vertical";

/** What a TabList and its Tabs draw, from Tabs, so composed tabs look the same as `items`. */
const TabsLook = React.createContext<{ variant: TabsVariant; orientation: TabsOrientation; size: ComponentSize; radius?: ComponentRadius; justify?: TabsJustify }>({
  variant: "underline",
  orientation: "horizontal",
  size: "medium",
});

const TAB =
  "relative isolate inline-flex h-10 shrink-0 cursor-pointer data-[disabled]:cursor-not-allowed items-center gap-ds-075 rounded-ds-small text-body font-[500] whitespace-nowrap text-ds-text-subtle outline-hidden " +
  "transition-colors duration-(--ds-duration-fast) motion-reduce:transition-none " +
  "data-[hovered]:text-ds-text data-[selected]:text-ds-text " +
  "data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused data-[disabled]:text-ds-text-disabled";

/** How far the fade reaches at an edge with more tabs past it; the selected tab is kept clear of it. */
const FADE_PX = 24;

/**
 * A horizontal row that has more tabs past an edge fades out at that edge (start, end or both), so the cut-off reads
 * as "more this way" on any background. The fade is a mask on the row, sized by two variables that are 0 at an edge
 * with nothing past it; `to right` in LTR, `to left` in RTL.
 */
const ROW_FADE =
  "[mask-image:linear-gradient(to_right,transparent,#000_var(--tabs-fade-start,0px),#000_calc(100%-var(--tabs-fade-end,0px)),transparent)] " +
  "rtl:[mask-image:linear-gradient(to_left,transparent,#000_var(--tabs-fade-start,0px),#000_calc(100%-var(--tabs-fade-end,0px)),transparent)]";

/**
 * Centres the tabs with auto margins on the first and last, not `justify-content: center`: when the tabs overflow the
 * margins fall to 0 and the row starts at its start edge and scrolls, where centring would cut off the first tabs.
 */
const CENTER_TABS = "[&>:first-child]:ms-auto [&>:last-child]:me-auto";

/** Which edges of a scrolling row have more past them, in reading order (RTL's scrollLeft runs negative). */
function overflowEdges(row: HTMLElement) {
  const scrolled = Math.abs(row.scrollLeft);
  return { start: scrolled > 1, end: scrolled + row.clientWidth < row.scrollWidth - 1 };
}

/**
 * The row of tabs. On a narrow screen it scrolls sideways (the scrollbar hidden, no snapping, never collapsed into a
 * select), fades at an edge with more tabs past it, and keeps the selected tab in view, clear of the fade, on mount,
 * whenever the selection changes and when web fonts finish loading. It scrolls the row alone, never the page (scrollIntoView would scroll every
 * ancestor, the window included).
 */
export function TabList({ children, "aria-label": label, "aria-labelledby": labelledBy, justify: ownJustify }: TabListProps) {
  const list = React.useRef<HTMLDivElement>(null);
  const selected = React.useContext(TabListStateContext)?.selectedKey;
  const look = React.useContext(TabsLook);
  const horizontal = look.orientation === "horizontal";
  const centered = horizontal && (ownJustify ?? look.justify) === "center";
  const [edges, setEdges] = React.useState({ start: false, end: false });
  const measure = React.useCallback(() => {
    const row = list.current;
    if (!row) return;
    const next = overflowEdges(row);
    setEdges((now) => (now.start === next.start && now.end === next.end ? now : next));
  }, []);
  // Scrolls the row alone so the selected tab is in view: rect deltas work the same in RTL. In a row that overflows
  // (so it can fade), a tab that is not the row's first or last keeps the fade's width clear of it.
  // The selected tab element last brought into view. React Aria builds the tabs in a second pass and hydration can
  // re-create them, so on mount the selected key can come before its tab is in the DOM, and a tab scrolled to can be
  // replaced (the row then clamps back to 0): a new selected element in the row is brought into view again.
  const revealed = React.useRef<HTMLElement | null>(null);
  const reveal = React.useCallback(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>("[data-selected]");
    if (!row || !tab) return;
    revealed.current = tab;
    const outer = row.getBoundingClientRect();
    const inner = tab.getBoundingClientRect();
    const fades = horizontal && row.scrollWidth > row.clientWidth;
    const roomBefore = fades && tab.previousElementSibling ? FADE_PX : 0;
    const roomAfter = fades && tab.nextElementSibling ? FADE_PX : 0;
    const [roomLeft, roomRight] = getComputedStyle(row).direction === "rtl" ? [roomAfter, roomBefore] : [roomBefore, roomAfter];
    if (inner.left - roomLeft < outer.left) row.scrollLeft -= outer.left - inner.left + roomLeft;
    else if (inner.right + roomRight > outer.right) row.scrollLeft += inner.right - outer.right + roomRight;
    measure();
  }, [horizontal, measure]);
  // The planned reveal and the row's last width live outside the effect below: it runs again whenever the tabs are new
  // elements (an app that maps them inline draws them new every time), and that must not lose a reveal under way.
  const frame = React.useRef(0);
  const width = React.useRef<number | null>(null);
  // After the frame's commits settle: a row whose tabs are re-created in the same frame would clamp an earlier scroll
  // back to 0.
  const revealSoon = React.useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(reveal);
  }, [reveal]);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), [revealSoon]);
  React.useEffect(() => {
    const row = list.current;
    if (!row || !horizontal) return;
    measure();
    row.addEventListener("scroll", measure, { passive: true });
    // The row's own width changing (its first real layout, a rotated phone, a resized panel) brings the selected tab
    // back into view; a tab growing (a count appearing) only re-measures the edges.
    width.current ??= row.clientWidth;
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (row.clientWidth !== width.current) {
              width.current = row.clientWidth;
              revealSoon();
            } else measure();
          });
    observer?.observe(row);
    for (const tab of Array.from(row.children)) observer?.observe(tab);
    const catchUp = () => {
      const tab = row.querySelector<HTMLElement>("[data-selected]");
      if (tab && tab !== revealed.current) revealSoon();
    };
    const replaced = typeof MutationObserver === "undefined" ? null : new MutationObserver(catchUp);
    replaced?.observe(row, { childList: true });
    // A selected tab re-created just before this effect ran again was seen by no observer.
    if (revealed.current) catchUp();
    // A web font arriving after the first reveal widens the tabs while the row keeps its width: the selected tab can
    // end up past the row's edge, so it is brought into view again once the fonts have loaded.
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    fonts?.addEventListener?.("loadingdone", revealSoon);
    return () => {
      fonts?.removeEventListener?.("loadingdone", revealSoon);
      row.removeEventListener("scroll", measure);
      observer?.disconnect();
      replaced?.disconnect();
    };
  }, [horizontal, measure, revealSoon, children]);
  React.useEffect(reveal, [selected, reveal]);
  const fade = horizontal && (edges.start || edges.end);
  return (
    <AriaTabList
      ref={list}
      aria-label={label}
      aria-labelledby={labelledBy}
      data-slot="tabs-list"
      data-overflow-start={horizontal && edges.start ? "" : undefined}
      data-overflow-end={horizontal && edges.end ? "" : undefined}
      style={fade ? ({ "--tabs-fade-start": edges.start ? `${FADE_PX}px` : "0px", "--tabs-fade-end": edges.end ? `${FADE_PX}px` : "0px" } as React.CSSProperties) : undefined}
      data-justify={centered ? "center" : undefined}
      className={cn(TAB_LIST[look.variant][look.orientation], "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden", fade && ROW_FADE, centered && CENTER_TABS)}
    >
      {children}
    </AriaTabList>
  );
}

/** One tab: its label, an optional count, and the sliding underline when selected. */
export function Tab({ id, children, count, isDisabled, "aria-label": ariaLabel }: TabProps) {
  const look = React.useContext(TabsLook);
  const boxed = look.variant !== "underline" && cn("rounded-ds-control-medium", TAB_BOXED[look.size], radiusClass(look.radius));
  return (
    <AriaTab
      id={id}
      isDisabled={isDisabled}
      aria-label={ariaLabel}
      data-slot="tab"
      className={cn(TAB, TAB_SIZE[look.size], boxed, look.orientation === "vertical" && "w-full justify-start")}
    >
      <SelectionIndicator data-slot="tab-indicator" className={cn(TAB_INDICATOR[look.variant][look.orientation], look.variant !== "underline" && radiusClass(look.radius))} />
      {children}
      {count !== undefined && count > 0 && (
        <span data-slot="tab-count" className="flex">
          <Badge variant="count" value={count} />
        </span>
      )}
    </AriaTab>
  );
}

/** A tab's view. It stays mounted while hidden, so its state (a scroll position, a half-filled filter) survives switching. */
export function TabPanel({ id, children }: TabPanelProps) {
  return (
    <AriaTabPanel
      id={id}
      shouldForceMount
      data-slot="tab-panel"
      className="outline-hidden data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused data-[inert]:hidden [&[inert]]:hidden"
    >
      {children}
    </AriaTabPanel>
  );
}

/**
 * Switches between views of the same object without leaving the page. Arrow keys (mirrored in RTL),
 * Home and End move between tabs; the selected tab holds focus. Give `items`, or compose `TabList`,
 * `Tab` and `TabPanel` as children; both render the same parts.
 */
function TabsBody({
  items, children, selectedKey, defaultSelectedKey, onSelectionChange, "aria-label": label, variant = "underline", orientation = "horizontal", size: ownSize, radius: ownRadius, justify,
}: TabsProps) {
  const defaults = useComponentDefaults();
  const size = ownSize ?? defaults.size ?? "medium";
  const radius = ownRadius ?? defaults.radius;
  const look = React.useMemo(() => ({ variant, orientation, size, radius, justify }), [variant, orientation, size, radius, justify]);
  return (
    <TabsLook.Provider value={look}>
      <AriaTabs
        selectedKey={selectedKey}
        defaultSelectedKey={defaultSelectedKey}
        onSelectionChange={onSelectionChange}
        orientation={orientation}
        data-slot="tabs"
        data-variant={variant}
        className={orientation === "vertical" ? "flex gap-ds-400" : "flex flex-col gap-ds-200"}
      >
        {items ? (
          <>
            <TabList aria-label={label}>
              {items.map((item) => (
                <Tab key={item.id} id={item.id} count={item.count} isDisabled={item.isDisabled} aria-label={item["aria-label"]}>
                  {item.label}
                </Tab>
              ))}
            </TabList>
            {items.map((item) => (
              <TabPanel key={item.id} id={item.id}>
                {item.panel}
              </TabPanel>
            ))}
          </>
        ) : (
          children
        )}
      </AriaTabs>
    </TabsLook.Provider>
  );
}

export type SegmentedControlItem = { id: Key; label: string };

export type SegmentedControlProps = {
  /** Names the group for assistive tech ("Period"); it is not shown. */
  label: string;
  /** Two to five short options ("Day", "Week", "Month"). */
  items: readonly SegmentedControlItem[];
  value?: Key;
  defaultValue?: Key;
  onChange?: (value: Key) => void;
  isDisabled?: boolean;
  /**
   * The track's corners: `none`, `small`, `medium` (the design), `large` or `full`; the segments inside stay
   * concentric (the track's radius minus its 2px padding). The provider's default otherwise.
   */
  radius?: ComponentRadius;
};

/** The track's radius as a value, which the segments' corners subtract the padding from. */
const SEGMENT_TRACK: Record<ComponentRadius, string> = {
  none: "rounded-none [--ds-segment-track-radius:0px]",
  small: "rounded-ds-small [--ds-segment-track-radius:var(--ds-radius-small)]",
  medium: "rounded-ds-medium [--ds-segment-track-radius:var(--ds-radius-medium)]",
  large: "rounded-ds-large [--ds-segment-track-radius:var(--ds-radius-large)]",
  full: "rounded-ds-full [--ds-segment-track-radius:9999px]",
};

/**
 * The selected segment's lifted surface (surface and shadow, not only colour); it slides to the next segment. Segments
 * sit in the 2px-padded track, so their corner is the track's minus that padding: concentric at every radius.
 */
const SEGMENT_INDICATOR =
  "absolute inset-0 -z-10 rounded-[max(0px,calc(var(--ds-segment-track-radius,var(--ds-radius-control-medium,var(--ds-radius-medium)))-2px))] bg-ds-background-segment-selected shadow-ds-raised " +
  "transition-[translate,width] duration-(--ds-duration-medium) ease-ds-standard motion-reduce:transition-none";

const SEGMENT =
  "inline-flex h-7 cursor-pointer data-[disabled]:cursor-not-allowed items-center rounded-[max(0px,calc(var(--ds-segment-track-radius,var(--ds-radius-control-medium,var(--ds-radius-medium)))-2px))] px-ds-150 text-body font-[500] whitespace-nowrap text-ds-text-subtle outline-hidden " +
  "transition-[background-color,color,box-shadow] duration-(--ds-duration-fast) motion-reduce:transition-none " +
  "data-[hovered]:text-ds-text " +
  "relative isolate data-[selected]:text-ds-text " +
  "data-[focus-visible]:inset-ring-2 data-[focus-visible]:inset-ring-ds-border-focused data-[disabled]:text-ds-text-disabled";

/**
 * Tabs' compact sibling for switching a filter or a scale (day · week · month), not for views. One
 * option is always chosen; arrow keys move between them.
 */
export function SegmentedControl({ label, items, value, defaultValue, onChange, isDisabled, radius: ownRadius }: SegmentedControlProps) {
  const radius = useRadius(ownRadius);
  const [own, setOwn] = React.useState<Key | undefined>(defaultValue ?? items[0]?.id);
  const current = value ?? own;
  return (
    <AriaToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={current === undefined ? [] : [current]}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next === undefined) return;
        if (value === undefined) setOwn(next);
        onChange?.(next);
      }}
      isDisabled={isDisabled}
      data-slot="segmented-control"
      className={cn("inline-flex w-fit max-w-full self-start gap-0.5 overflow-x-auto rounded-ds-control-medium bg-ds-background-neutral p-0.5", "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden", radius && SEGMENT_TRACK[radius])}
    >
      {items.map((item) => (
        <AriaToggleButton key={item.id} id={item.id} data-slot="segment" className={SEGMENT}>
          <SelectionIndicator data-slot="segment-indicator" className={SEGMENT_INDICATOR} />
          {item.label}
        </AriaToggleButton>
      ))}
    </AriaToggleButtonGroup>
  );
}

/** Tabs with its own `motion` (auto, reduce or none); see TabsBody for the component itself. */
export function Tabs({ motion, ...props }: TabsProps & WithMotion) {
  return (
    <MotionScope motion={motion}>
      <TabsBody {...(props as TabsProps)} />
    </MotionScope>
  );
}
