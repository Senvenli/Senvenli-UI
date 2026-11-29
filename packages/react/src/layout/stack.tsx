import * as React from "react";

import { cn } from "../utils";
import { boxClasses, sizeClasses, type BoxProps } from "./box";
import { ALIGN_ITEMS, GAP, JUSTIFY, JUSTIFY_AT, MIN_HEIGHT_VIEWPORT, responsiveClasses, type Align, type Justify, type MinHeight, type Responsive, type Space } from "./tokens";

export type StackVerticalProps = Omit<BoxProps, "minHeight"> & {
  /** `vertical` (default): children stacked on the block axis. */
  direction?: "vertical";
  /** Gap between children (`gap`, never margins). */
  space?: Space;
  /** Cross-axis alignment (inline axis). */
  align?: Exclude<Align, "baseline">;
  /**
   * Main-axis distribution (block axis): `center` puts the children in the middle of a taller stack. Or one per
   * viewport breakpoint, mobile-first: `{ base: "start", md: "center" }` (top on phones, centred on wide screens).
   */
  justify?: Responsive<Justify>;
  /**
   * `viewport`: at least the screen's height (an app or sign-in page frame), with a `grow` child taking the space left
   * between the header and the footer. The small viewport height, so a phone's collapsing browser bars move nothing.
   * Or a step of the height scale (`small` 20rem, `medium` 30rem, `large` 40rem), as on Box.
   */
  minHeight?: "viewport" | MinHeight;
};

/** Vertical flow: children stacked on the block axis with a token gap. */
const VerticalStack = React.forwardRef<HTMLElement, Omit<StackVerticalProps, "direction">>(function VerticalStack(
  { as = "div", space, align, justify, minHeight, padding, paddingInline, paddingBlock, background, radius, shadow, border, maxWidth, grow, children, ...rest },
  ref,
) {
  return React.createElement(
    as,
    {
      ...rest,
      ref,
      "data-slot": "stack",
      className: cn(
        "flex flex-col",
        space && GAP[space],
        align && ALIGN_ITEMS[align],
        responsiveClasses(justify, JUSTIFY, JUSTIFY_AT),
        minHeight === "viewport" && MIN_HEIGHT_VIEWPORT,
        boxClasses({ padding, paddingInline, paddingBlock, background, radius, shadow, border }),
        sizeClasses({ maxWidth, grow, minHeight: minHeight === "viewport" ? undefined : minHeight }),
      ),
    },
    children,
  );
});

/** The horizontal flow's props (Stack with `direction="horizontal"`). */
export type InlineProps = BoxProps & {
  space?: Space;
  /** Block-axis alignment of the items. */
  align?: Align;
  /** Distribution along the inline axis; `start` is the reading start, so RTL flips with it. */
  justify?: Justify;
  /** Wrap onto new lines when space runs out. Default `true`. */
  wrap?: boolean;
};

/** Horizontal flow on the inline axis, wrapping by default. */
export const Inline = React.forwardRef<HTMLElement, InlineProps>(function Inline(
  { as = "div", space, align = "center", justify, wrap = true, padding, paddingInline, paddingBlock, background, radius, shadow, border, maxWidth, grow, minHeight, children, ...rest },
  ref,
) {
  return React.createElement(
    as,
    {
      ...rest,
      ref,
      "data-slot": "inline",
      className: cn(
        "flex flex-row",
        wrap ? "flex-wrap" : "flex-nowrap",
        space && GAP[space],
        ALIGN_ITEMS[align],
        justify && JUSTIFY[justify],
        boxClasses({ padding, paddingInline, paddingBlock, background, radius, shadow, border }),
        sizeClasses({ maxWidth, grow, minHeight }),
      ),
    },
    children,
  );
});

export type StackHorizontalProps = InlineProps & {
  /** `horizontal`: children in a row on the inline axis, wrapping by default (`wrap`), with `justify`. */
  direction: "horizontal";
};

export type StackProps = StackVerticalProps | StackHorizontalProps;

/**
 * Children in a line with a token gap (`gap`, never margins): `direction="vertical"` (default) stacks them on the
 * block axis; `horizontal` puts them in a row on the inline axis, wrapping by default, with `justify` and `align`.
 */
export const Stack = React.forwardRef<HTMLElement, StackProps>(function Stack(props, ref) {
  if (props.direction === "horizontal") {
    const { direction: _direction, ...rest } = props;
    return <Inline {...rest} ref={ref} />;
  }
  const { direction: _direction, ...rest } = props;
  return <VerticalStack {...rest} ref={ref} />;
});
