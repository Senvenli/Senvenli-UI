import type { ExampleMeta } from "../types";

export default [
  { id: "context", title: "Context for a screen reader", description: "The glyph says it to the eye; the hidden words say it to a screen reader." },
  { id: "live", title: "Announce a change", description: "`live` reads the text aloud when it changes: here the number of results after each press." },
] satisfies ExampleMeta[];
