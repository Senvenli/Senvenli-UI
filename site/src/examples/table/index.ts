import type { ExampleMeta } from "../types";

export default [
  { id: "orders", title: "Orders", description: "Columns as data: money aligned to the end, a status as a lozenge, two lines in one cell." },
  { id: "selection", title: "Row selection", description: "A checkbox per row and one in the header for the whole table." },
  { id: "sorting", title: "Sortable columns", description: "The table reports the sort; you sort the rows, here or on the server." },
  { id: "loading", title: "Loading", description: "`isLoading` with no rows shows skeleton lines under the header; with rows, they stay usable and dim under a bar until the new ones arrive." },
  { id: "collapse", title: "Cards on small screens", description: "`collapseBelow=\"md\"`: under 768px each row becomes a card, the row header as its title and the other columns as label–value lines. Selection and opening a row work the same." },
  { id: "card-places", title: "Short cards", description: "`cardPlace` on a column gives it a place on the card instead of a labelled line: the total beside the name, the status and the date in one line under it. Screen readers still hear each column's name." },
  { id: "link-row-header", title: "A link as the row header", description: "When the row header draws a link or a badge, `textValue` gives the row its name: for typeahead, and for the card screen readers announce under `collapseBelow`." },
  { id: "row-actions", title: "Row actions", description: "`isActions` marks the column of a row's menu: its header is for screen readers, it never sorts and sits at the end. Under `collapseBelow` the menu moves to the card's top end, beside the title." },
  { id: "column-width", title: "Column width", description: "`width` caps a column: a longer value and its second line end in an ellipsis, plain text wraps inside the width. Screen readers still read the whole value." },
  { id: "radius", title: "Radius", description: "`radius` on the frame; the provider can set it for every component." },
] satisfies ExampleMeta[];
