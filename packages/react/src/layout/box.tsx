import * as React from "react";

import { cn } from "../utils";
import {
  BACKGROUND, GROW, MAX_WIDTH, MAX_WIDTH_AT, MIN_HEIGHT, PADDING, PADDING_BLOCK, PADDING_INLINE, RADIUS, SHADOW, borderClass, responsiveClasses,
  type Background, type Border, type MaxWidth, type MinHeight, type Radius, type Responsive, type Shadow, type Space,
} from "./tokens";

/** Visual props shared by Box and Pressable. Token names only. */
export type BoxStyleProps = {
  padding?: Space;
  paddingInline?: Space;
  paddingBlock?: Space;
  background?: Background;
  radius?: Radius;
  shadow?: Shadow;
  border?: Border;
};

export function boxClasses({ padding, paddingInline, paddingBlock, background, radius, shadow, border }: BoxStyleProps) {
  return cn(
    padding && PADDING[padding],
    paddingInline && PADDING_INLINE[paddingInline],
    paddingBlock && PADDING_BLOCK[paddingBlock],
    background && BACKGROUND[background],
    radius && RADIUS[radius],
    shadow && SHADOW[shadow],
    borderClass(border),
  );
}

/** How much room a layout part takes: a measure it stops at, and whether it grows into the space left. */
export type LayoutSizeProps = {
  /**
   * The widest it gets, from the measure scale: `small` 24rem (a form), `medium` 35rem, `large` 55rem (a card),
   * `xlarge` 75rem. It fills the width up to that; centre it with the parent's `align="center"`. Or one per viewport
   * breakpoint, mobile-first, as Grid's `columns`: `{ base: "small", md: "large" }` (a narrow card on phones).
   */
  maxWidth?: Responsive<MaxWidth>;
  /** Takes the space left in a Stack or SplitPane (the middle between a header and a footer). */
  grow?: boolean;
  /**
   * The least it gets, from the height scale: `small` 20rem, `medium` 30rem, `large` 40rem. For a card or panel whose
   * content changes (the steps of a sign-in), so the page around it does not jump.
   */
  minHeight?: MinHeight;
};

export function sizeClasses({ maxWidth, grow, minHeight }: LayoutSizeProps) {
  return cn(responsiveClasses(maxWidth, MAX_WIDTH, MAX_WIDTH_AT), grow && GROW, minHeight && MIN_HEIGHT[minHeight]);
}

type LayoutElement = "div" | "section" | "article" | "aside" | "header" | "footer" | "main" | "nav" | "ul" | "ol" | "li" | "span" | "form" | "fieldset";

/** HTML attributes a layout primitive passes through. No `className` or `style`: look comes from token props. */
export type LayoutHTMLProps = Omit<React.AllHTMLAttributes<HTMLElement>, "className" | "style" | "color" | "as" | "wrap">;

export type BoxProps = BoxStyleProps & LayoutSizeProps & LayoutHTMLProps & {
  as?: LayoutElement;
  children?: React.ReactNode;
};

/** One element whose padding, ground, radius, shadow and border come from tokens. */
export const Box = React.forwardRef<HTMLElement, BoxProps>(function Box(
  { as = "div", padding, paddingInline, paddingBlock, background, radius, shadow, border, maxWidth, grow, minHeight, children, ...rest },
  ref,
) {
  return React.createElement(
    as,
    {
      ...rest,
      ref,
      "data-slot": "box",
      className: cn(boxClasses({ padding, paddingInline, paddingBlock, background, radius, shadow, border }), sizeClasses({ maxWidth, grow, minHeight })) || undefined,
    },
    children,
  );
});
