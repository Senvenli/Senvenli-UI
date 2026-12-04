import type { ExampleMeta } from "../types";

export default [
  { id: "related-actions", title: "Related actions", description: "Two to four buttons that act on the same thing, joined into one unit." },
  { id: "split", title: "Split button", description: "A main action with a second button for its alternatives." },
  { id: "icon-only", title: "Icon buttons", description: "Each button keeps its own accessible name; the group has one too." },
  { id: "radius", title: "Radius", description: "`radius` shapes the outer corners; the inner ones stay square." },
] satisfies ExampleMeta[];
