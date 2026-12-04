import type { SortDescriptor } from "react-aria-components";

/**
 * How a DataTable's view is written in the URL. One module on purpose: the format is a public contract
 * (links get shared and bookmarked), and a change touches only this file.
 *
 * Flat and readable: `?q=acme&status=active&status=paused&sort=name&dir=desc&page=2&perPage=50`
 * - `q` the search, `page` 1-based, `sort` the column key with `dir=asc|desc`, `perPage` the page size;
 * - each filter its own param named by its key, a multi-value filter repeated (values may hold commas);
 * - defaults are left out (page 1, the default sort, no search, no filters, the default page size), so a plain list has a clean URL;
 * - with `syncSearch: false` the search is never written or read (`q` stays out of the URL, and of logs);
 * - `urlKey` prefixes every name (`orders.page`) when two tables share a page.
 * Params that are not the table's are kept as they are.
 */

export type DataTableView = {
  /** 1-based. */
  page: number;
  sort?: SortDescriptor;
  search: string;
  /** Filter key → the selected values; a key with no values is not filtering. */
  filters: Readonly<Record<string, readonly string[]>>;
  /** Rows per page, picked in the pager; the table's `pageSize` when left out. */
  pageSize?: number;
};

export type DataTableUrlOptions = {
  urlKey?: string;
  /** The filter keys the table knows; other params are never read as filters. */
  filterKeys: readonly string[];
  defaultSort?: SortDescriptor;
  /** The table's `pageSize`, left out of the URL. */
  defaultPageSize?: number;
  /** The sizes the pager offers; `perPage` is read only when it is one of them. */
  pageSizeOptions?: readonly number[];
  /** `false` keeps the search out of the URL: `q` is never written, and an incoming one is ignored. */
  syncSearch?: boolean;
};

const RESERVED = ["q", "sort", "dir", "page", "perPage"] as const;

const nameOf = (name: string, urlKey?: string) => (urlKey ? `${urlKey}.${name}` : name);

/** The view a URL holds, with defaults for what it leaves out. */
export function readView(params: URLSearchParams, { urlKey, filterKeys, defaultSort, pageSizeOptions, syncSearch = true }: DataTableUrlOptions): DataTableView {
  const get = (name: string) => params.get(nameOf(name, urlKey));
  const page = Number.parseInt(get("page") ?? "", 10);
  const column = get("sort");
  const dir = get("dir");
  const filters: Record<string, string[]> = {};
  for (const key of filterKeys) {
    if ((RESERVED as readonly string[]).includes(key)) continue;
    const values = params.getAll(nameOf(key, urlKey)).filter(Boolean);
    if (values.length) filters[key] = values;
  }
  const perPage = Number(get("perPage") ?? "");
  const view: DataTableView = {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    sort: column ? { column, direction: dir === "desc" ? "descending" : "ascending" } : defaultSort,
    search: syncSearch ? (get("q") ?? "") : "",
    filters,
  };
  // Only a size the pager offers: a hand-edited `?perPage=100000` is ignored.
  if (pageSizeOptions?.includes(perPage)) view.pageSize = perPage;
  return view;
}

/** The URL params for a view: the table's own names rewritten, every other param kept. */
export function writeView(
  base: URLSearchParams,
  view: DataTableView,
  { urlKey, filterKeys, defaultSort, defaultPageSize, syncSearch = true }: DataTableUrlOptions,
): URLSearchParams {
  const next = new URLSearchParams(base);
  for (const name of [...RESERVED, ...filterKeys]) next.delete(nameOf(name, urlKey));
  const search = view.search.trim();
  if (search && syncSearch) next.set(nameOf("q", urlKey), search);
  for (const key of filterKeys) {
    if ((RESERVED as readonly string[]).includes(key)) continue;
    for (const value of view.filters[key] ?? []) next.append(nameOf(key, urlKey), value);
  }
  const isDefaultSort =
    (!view.sort && !defaultSort) ||
    (view.sort && defaultSort && String(view.sort.column) === String(defaultSort.column) && view.sort.direction === defaultSort.direction);
  if (view.sort && !isDefaultSort) {
    next.set(nameOf("sort", urlKey), String(view.sort.column));
    next.set(nameOf("dir", urlKey), view.sort.direction === "descending" ? "desc" : "asc");
  }
  if (view.page > 1) next.set(nameOf("page", urlKey), String(view.page));
  if (view.pageSize !== undefined && view.pageSize !== defaultPageSize) next.set(nameOf("perPage", urlKey), String(view.pageSize));
  return next;
}
