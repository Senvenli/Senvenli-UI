import type { ExampleMeta } from "../types";

export default [
  { id: "action", title: "A task kept in reach", description: "Fixed to the bottom corner by default; `placement=\"inline\"` keeps it in the flow, as here." },
  { id: "link", title: "A link", description: "With `href` it opens a contact or chat page, in a new tab unless `target` says otherwise." },
  { id: "icon-only", title: "Icon only", description: "`iconOnly`: a round button at every width; `label` stays its accessible name." },
  { id: "radius", title: "Radius", description: "Round by default; its own `radius` makes it a rounded rectangle. A provider default leaves it round." },
] satisfies ExampleMeta[];
