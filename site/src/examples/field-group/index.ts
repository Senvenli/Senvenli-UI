import type { ExampleMeta } from "../types";

export default [
  { id: "search-bar", title: "A search bar", description: "Text, a select and a date joined into one frame, with the action at the end." },
  { id: "states", title: "Invalid and disabled", description: "An invalid segment takes the danger border; its message shows under the group." },
  { id: "right-to-left", title: "Right to left", description: "Every edge is logical, so the segments and dividers mirror." },
  { id: "stacking", title: "Stacking", description: "Below `stackBelow` of its own width the segments stack in one column." },
] satisfies ExampleMeta[];
