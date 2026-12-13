import type { ExampleMeta } from "../types";

export default [
  { id: "orders", title: "Orders", description: "A client list of forty rows: search, a status filter, a column picker, paging and a bulk action." },
  { id: "server", title: "A server list", description: "`query` fetches one page for the current view; the table shows loading, empty and error states itself." },
  { id: "refresh-failed", title: "When a refresh fails", description: "Turn on \"Fail the next load\" and change the page: the rows that loaded stay under a banner with Try again; only a failed first load replaces them." },
  { id: "search-and-size", title: "Search on Enter, a page-size picker", description: "`searchTrigger=\"submit\"` runs a costly search only on Enter; `pageSizeOptions` adds a size picker to the pager; `syncSearch: false` keeps the typed address out of the URL. Use `showSearch={false}` for a list with no text search." },
  { id: "toolbar", title: "Search label, a single-choice filter and app controls", description: "`searchLabel` and `searchPlaceholder` name the box; `selectionMode: \"single\"` gives a filter \"All\" plus one value; `toolbarStart` and `toolbarEnd` put the app's own controls in the same row; `noResultsState` says what a search or filter with no rows means for this list. Under `collapseBelow` the search takes the full width." },
  { id: "activity", title: "A date range, a refetch and app state", description: "`type: \"dateRange\"` adds a date and time range with quick ranges; the view holds it as one `start~end` value, read with `parseDateRangeFilter`. `queryKey` refetches from page 1 when app state the query reads changes; `ref.current.reload()` refetches the same page. Both keep the rows on screen, dimmed." },
  { id: "labels-above", title: "Labels above the controls", description: "`labels=\"above\"`: the search box and every filter carry a visible label above them, a filter button shows only its value (\"All\", \"Packed\", \"2 selected\"), and Export and Columns sit level with the controls." },
] satisfies ExampleMeta[];
