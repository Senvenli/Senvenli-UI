import type { ExampleMeta } from "../types";

export default [
  { id: "views", title: "Views of one record", description: "Short nouns; a count can follow a label." },
  { id: "composed", title: "Composed from parts", description: "`TabList`, `Tab` and `TabPanel` as children: an icon in a label, panels built from your own components." },
  { id: "variants", title: "Variants and sizes", description: "`underline` (default), `pills` and `outline`; `size` small, medium or large." },
  { id: "overflow", title: "More tabs than fit", description: "On a narrow screen the row scrolls sideways with no scrollbar, fades at an edge with more tabs past it, and keeps the selected tab in view." },
  { id: "centered", title: "Centred", description: "`justify=\"center\"` centres the tabs in a full-width row; when they do not fit, the row starts at the start edge and scrolls. A locked tab says so with `aria-label`." },
  { id: "vertical", title: "Vertical", description: "`orientation=\"vertical\"`: the tabs in a column beside the panel; arrows go up and down." },
  { id: "controlled", title: "Controlled", description: "The app owns the selected tab, for example to keep it in the URL." },
  { id: "radius", title: "Radius", description: "`radius` on `pills` and `outline` tabs and on SegmentedControl: none, small, medium (the design), large or full; the provider can set it for every component." },
  { id: "segmented-control", title: "SegmentedControl", description: "A small set of options switched inline, with no panels of its own." },
] satisfies ExampleMeta[];
