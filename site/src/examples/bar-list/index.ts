import type { ExampleMeta } from "../types";

export default [
  { id: "top-products", title: "Top products", description: "The five largest, with the rest behind \"Show all\"." },
  { id: "linked", title: "With links", description: "Each name opens its record; `limit` sets how many rows show first." },
  { id: "filter", title: "Press a row to filter", description: "`onRowPress` makes rows buttons and `selectedIds` marks the active ones; `secondaryValue` shows each row's share." },
  { id: "steady-height", title: "A steady height", description: "`minRows` keeps the room of that many rows while the list loads, with fewer rows and when it is empty, so nothing below it moves." },
] satisfies ExampleMeta[];
