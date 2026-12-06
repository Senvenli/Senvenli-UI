import type { ExampleMeta } from "../types";

export default [
  { id: "report-month", title: "A month by its name", description: "The month reads as a word (\"November 2026\"); pressing it opens the twelve months, with This month and Clear. Nothing is typed." },
  { id: "step-by-month", title: "Previous and next month", description: "Two square Buttons with `variant=\"field\"`, 8px apart, step the month: the field's look, size and radius; the picker stays one width as the name changes." },
  { id: "bounds", title: "With a range", description: "`minValue` and `maxValue` count by month: months outside cannot be picked." },
  { id: "sizes", title: "Sizes", description: "`size`: small (32px), medium (36px) or large (44px), the scale of the other fields and Button." },
  { id: "filled", title: "Filled", description: "`variant=\"filled\"`, like the other fields; the provider's `defaults.fieldVariant` sets it for every field." },
  { id: "turkish", title: "In Turkish", description: "The locale names the month; the label is yours." },
] satisfies ExampleMeta[];
