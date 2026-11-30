import type { ExampleMeta } from "../types";

export default [
  { id: "basic", title: "Stacked content", description: "One gap between every child, set with `space`." },
  { id: "aligned", title: "Aligned", description: "`align` places the children on the inline axis." },
  { id: "measure", title: "A measure", description: "`maxWidth` stops a part at a measure from the scale (small 24rem for a form) while it fills up to it; the parent's `align` centres it." },
  { id: "page-frame", title: "A page frame", description: "`minHeight=\"viewport\"` on the outer stack and `grow` on the middle: a header and a footer with the content centred between them." },
  { id: "responsive", title: "Per screen size", description: "`maxWidth` and `justify` take a value per breakpoint, as Grid's `columns` does: a narrow card at the top on phones, a wider one centred from 768px." },
  { id: "as-list", title: "As a list", description: "`as` keeps the list semantics while the stack sets the rhythm." },
  { id: "horizontal-actions", title: "Horizontal: A row of actions", description: "Short items side by side with one gap." },
  { id: "horizontal-space-between", title: "Horizontal: Space between", description: "A title at the start and its actions at the end." },
  { id: "horizontal-wrapping", title: "Horizontal: Wrapping", description: "Items move to a new line when the row runs out of room." },
] satisfies ExampleMeta[];
