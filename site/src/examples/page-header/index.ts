import type { ExampleMeta } from "../types";

export default [
  { id: "page", title: "A page's title and actions", description: "On its own, the header renders in place at the top of the page." },
  { id: "detail", title: "A detail page", description: "Breadcrumbs above the title say where the page sits." },
  { id: "back", title: "A way back", description: "On a detail page under its list, an icon-only link before the title goes back. It mirrors in right-to-left pages; use it or breadcrumbs, not both." },
  { id: "bar", title: "In the shell's bar", description: "Under a provider, the page's header shows in PageHeaderBar, outside the content that scrolls." },
  { id: "actions", title: "Actions as data", description: "Give the actions as data and the bar fits a phone in one row: the main action and a single other one become icons, two or more go behind three dots. With `back`, the menu button is hidden." },
] satisfies ExampleMeta[];
