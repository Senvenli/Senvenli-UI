import type { ExampleMeta } from "../types";

export default [
  { id: "order", align: "stretch", title: "A record's fields", description: "Label beside value, with a rule between rows; an empty value reads \"Not set\"." },
  { id: "stacked", align: "stretch", title: "Stacked", description: "Label over value in columns, for summaries and cards." },
  { id: "copy-and-action", align: "stretch", title: "Copyable values and actions", description: "A reference people paste elsewhere gets a copy button; a field may carry its own action." },
  { id: "total", align: "stretch", title: "Prices with a total", description: "`align=\"end\"` puts the figures against the far edge, and `isTotal` sets the sum apart." },
] satisfies ExampleMeta[];
