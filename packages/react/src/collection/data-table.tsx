"use client";

import type { Density } from "../density";
import * as React from "react";
import { useLocale, type Key, type Selection, type SortDescriptor } from "react-aria-components";

import { surfaceRadiusClass, useRadius, type ComponentRadius } from "../defaults";
import { cn } from "../utils";
import { Button } from "../action/button";
import { EmptyState } from "../feedback/empty-state";
import { Banner } from "../feedback/banner";
import { SearchField } from "../form/search-field";
import {
  intlLocale,
  retryLabel,
  tableClearFiltersLabel,
  tableColumnsLabel,
  tableEmptyLabel,
  tableLoadFailedHintLabel,
  tableLoadFailedLabel,
  tableNoResultsLabel,
  tableRefreshFailedHintLabel,
  tableRefreshFailedLabel,
  tableFilterAllLabel,
  tableSearchLabel,
  tableSelectedLabel,
  tableToolsLabel,
} from "../i18n";
import { Pagination } from "../navigation/pagination";
import { BulkBar, Toolbar, ToolbarSpacer } from "../layout/toolbar";
import { Menu } from "../overlay/floating";
import { matchesQuery } from "../selection/match";
import type { DataTableView } from "./data-table-url";
import { TableView, uniqueRowKeys, type TableColumn } from "./table";

export type DataTableColumn<T> = TableColumn<T> & {
  /** Offered in the column picker ("Columns"); the row header column never hides. */
  isHideable?: boolean;
  /**
   * The value sorted and searched in a client list; the row's value under `key` by default. On the row header column
   * it also names the row (its `textValue`) unless `textValue` is given.
   */
  value?: (row: T) => string | number | null | undefined;
};

export type DataTableFilter = {
  /** Also the URL param name. */
  key: string;
  /** "Durum". */
  label: string;
  options: readonly { id: string; label: string }[];
  /** A client list's value(s) for this filter; the row's value under `key` by default (a nested or derived field). */
  value?: (row: never) => string | readonly string[] | null | undefined;
  /**
   * `multiple` (default): any number of options. `single`: one option or "All" (no filter), for a value the API takes
   * once (a status, a view). Either way the view holds a list, so the URL, "Clear filters" and the empty state follow.
   */
  selectionMode?: "single" | "multiple";
};

export type DataTableQuery = DataTableView & { pageSize: number };

export type DataTableResult<T> = { rows: readonly T[]; total: number };

export type DataTableBulkAction = {
  id: string;
  /** A verb ("Send reminder"). */
  label: string;
  /**
   * Runs on the selected keys (across pages, filtered-out rows included). When it resolves the selection
   * clears and the list reloads; when it rejects both stay, so tell the user why from here (a toast).
   */
  onAction: (keys: Key[]) => unknown;
};

type DataTableBase<T> = {
  /** Names the table ("Orders"). */
  "aria-label": string;
  columns: readonly DataTableColumn<T>[];
  /**
   * The row's stable id; `row.id` by default. Selection is kept by it across pages. Ids must be unique within
   * the list; build one from the fields that are when the data has none (`${row.date}:${row.channel}`). A
   * repeated id on a page still renders every row: the later ones are keyed `a#2`, `a#3`, … in row order, and
   * selection, bulk actions and `onRowAction` receive those suffixed keys; a development warning names the
   * repeated ids. A suffixed key follows the row's position, not the row: after a sort, filter
   * or page change a selection made through it can move to another copy, and an id repeated on two pages is
   * one key, so selecting it on one page selects it on both.
   */
  rowKey?: (row: T) => Key;
  filters?: readonly DataTableFilter[];
  bulkActions?: readonly DataTableBulkAction[];
  defaultSort?: SortDescriptor;
  /** Column key → shown; columns left out are shown. Pass with `onColumnVisibilityChange` to own it. */
  columnVisibility?: Readonly<Record<string, boolean>>;
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  /** Opens the record (row press while nothing is selected). */
  onRowAction?: (key: Key) => void;
  /** Rows per page; 20 by default. With `pageSizeOptions`, the size shown until the pager picks another. */
  pageSize?: number;
  /**
   * The sizes the pager offers (`[25, 50, 100]`); left out, there is no size picker. The picked size is the view's
   * `pageSize` (kept in the URL as `perPage` by `useDataTableUrl`, given the same options) and starts again at page 1.
   */
  pageSizeOptions?: readonly number[];
  /** Names the search box ("Search customers"); "Search" by default. Also its placeholder unless `searchPlaceholder` is given. */
  searchLabel?: string;
  /** The hint inside the empty search box ("Company or email"); `searchLabel` by default. */
  searchPlaceholder?: string;
  /**
   * App controls in the toolbar row, after the filters: a compact (`size="small"`) Select, ComboBox or Switch the
   * list depends on. Their state is the app's: not in the view or the URL, not cleared by "Clear filters".
   */
  toolbarStart?: React.ReactNode;
  /** App controls at the toolbar's end, before the column picker: an export or an "Add" button. */
  toolbarEnd?: React.ReactNode;
  /**
   * `false` leaves out the search box, for a list whose API has no text search; the view's `search` is then ignored
   * (a stale `?q=` filters nothing). `true` by default.
   */
  showSearch?: boolean;
  /** How long typing pauses before the search runs, in ms; 300 by default, `0` searches on every keystroke. */
  searchDebounce?: number;
  /**
   * When the search runs: `change` (default) once typing pauses, `submit` only on Enter, for a costly search or one
   * the app checks first. In both, Enter runs a waiting search at once and clearing the box clears the search.
   */
  searchTrigger?: "change" | "submit";
  /** The range sentence: (41, 60, 1204) → "41–60 of 1,204". */
  formatRange?: (from: number, to: number, total: number) => string;
  /**
   * What an empty list shows (with no search or filter active): an `EmptyState size="small"` with the action that
   * fills it. "No records yet" by default.
   */
  emptyState?: React.ReactNode;
  /**
   * The view (page, sort, search, filters), controlled. Keep it in the URL with `useDataTableUrl`, or anywhere else;
   * left out, the table keeps it itself.
   */
  view?: DataTableView;
  /** The first view when uncontrolled: page 1, the default sort, no search and no filters by default. */
  defaultView?: Partial<DataTableView>;
  /** Called with the whole next view on every change (a new sort, search, filter or page). */
  onViewChange?: (view: DataTableView) => void;
  /** `comfortable` (default, rows of at least 48px) or `compact` (36px rows) for a dense screen that needs every row in view. */
  density?: Density;
  /**
   * Below this viewport breakpoint the rows become cards (row header as title, other shown columns as label–value
   * lines); search, filters, selection, bulk actions and paging stay. Not for virtualized lists.
   */
  collapseBelow?: "sm" | "md" | "lg";
  /** A collapsed row's own content, in place of the label–value lines. */
  renderCollapsedRow?: (row: T) => React.ReactNode;
  /**
   * The table's frame (and its error panel): `none`, `small`, `medium`, `large` (the design) or `full`, which stops at the largest surface
   * corner. The provider's default otherwise.
   */
  radius?: ComponentRadius;
};

export type DataTableProps<T> = DataTableBase<T> &
  (
    | {
        /**
         * A server list: fetches one page for the view; aborted when the view changes again. It is read when
         * the view changes, not when the function does: for a list that depends on something else (a parent
         * tab), give the DataTable a `key` from it so it starts afresh.
         */
        query: (view: DataTableQuery, signal: AbortSignal) => Promise<DataTableResult<T>>;
        rows?: never;
        isLoading?: never;
        virtualizeAbove?: never;
        height?: never;
      }
    | {
        /** A client list: searched, filtered and sorted here; paged, or virtualized when long. */
        rows: readonly T[];
        query?: never;
        /**
         * The app is fetching `rows`: skeleton lines while there are none yet, the rows dimmed under a sweeping bar
         * once there are. A `query` list tracks this itself.
         */
        isLoading?: boolean;
        /** Client lists longer than this render only the rows in view instead of pages. 200 by default. */
        virtualizeAbove?: number;
        /** The virtualized list's height in px. 480 by default. */
        height?: number;
      }
  );

/** The row's value for a column, as a client list sorts and searches it. */
function cellValue<T>(row: T, column: DataTableColumn<T>) {
  return column.value ? column.value(row) : ((row as Record<string, unknown>)[column.key] as string | number | null | undefined);
}

/** A single-choice filter's "All" item: no filter. Not an option id an app would use. */
const FILTER_ALL = "\u0000all";

/** Where the rows become cards, the search box takes the toolbar's whole first line. */
const SEARCH_WIDTH = { sm: "max-sm:w-full", md: "max-md:w-full", lg: "max-lg:w-full" } as const;

/** One empty list for every render, so memos keyed on `filters` hold for tables without filters. */
const NO_FILTERS: readonly DataTableFilter[] = [];

/** One function for every render, so memos keyed on `rowKey` hold. */
const defaultRowKey = (row: object): Key => (row as { id: Key }).id;

/**
 * The record list of a back office or admin screen: Toolbar (search, filters, column picker), a compact Table
 * with sortable headers and selection, the bulk bar while rows are selected, Pagination, and loading,
 * empty and error states in the table's frame. Page, sort, filters and search are the `view`, kept by the
 * table or by the app; `useDataTableUrl` keeps it in the URL, so a reload or a shared link shows the same view. Server lists page;
 * client lists over 200 rows render only the rows in view. Selection survives paging and clears after a
 * bulk action settles.
 */
export function DataTable<T extends object>(props: DataTableProps<T>) {
  const {
    "aria-label": label,
    columns,
    rowKey = defaultRowKey as (row: T) => Key,
    filters = NO_FILTERS,
    bulkActions = [],
    defaultSort,
    onRowAction,
    pageSize: defaultPageSize = 20,
    pageSizeOptions,
    showSearch = true,
    searchLabel,
    searchPlaceholder,
    toolbarStart,
    toolbarEnd,
    searchDebounce = 300,
    searchTrigger = "change",
    formatRange,
    emptyState,
    density = "comfortable",
    collapseBelow,
    renderCollapsedRow,
  } = props;
  const { locale } = useLocale();
  const radius = useRadius(props.radius);
  // The view: the app's (`view`), or the table's own.
  const [own, setOwn] = React.useState<DataTableView>(() => ({ page: 1, sort: defaultSort, search: "", filters: {}, ...props.defaultView }));
  const view = props.view ?? own;
  const pageSize = view.pageSize ?? defaultPageSize;
  // Without a box there is no search: a view that still names one (an old `?q=`) filters nothing.
  const search = showSearch ? view.search : "";
  const viewRef = React.useRef(view);
  viewRef.current = view;
  const setView = (patch: Partial<DataTableView>) => {
    // Anything but a page change starts again at page 1.
    const next = { ...viewRef.current, ...patch, page: patch.page ?? 1 };
    viewRef.current = next;
    if (props.view === undefined) setOwn(next);
    props.onViewChange?.(next);
  };
  // The search box answers each keystroke; the view (the fetch, and the URL with useDataTableUrl) follows once typing
  // pauses. A view changed from outside (Back and Forward, a host router) brings the box along.
  const [searchInput, setSearchInput] = React.useState(view.search);
  const searchTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(searchTimer.current), []);
  const shownSearch = React.useRef(view.search);
  React.useEffect(() => {
    if (view.search === shownSearch.current) return;
    shownSearch.current = view.search;
    clearTimeout(searchTimer.current);
    setSearchInput(view.search);
  }, [view.search]);
  const commitSearch = (next: string) => {
    clearTimeout(searchTimer.current);
    shownSearch.current = next;
    if (next !== viewRef.current.search) setView({ search: next });
  };
  const onSearch = (next: string) => {
    setSearchInput(next);
    clearTimeout(searchTimer.current);
    if (searchTrigger === "submit") return;
    if (searchDebounce <= 0) commitSearch(next);
    else searchTimer.current = setTimeout(() => commitSearch(next), searchDebounce);
  };

  // Columns the picker hides.
  const [ownVisibility, setOwnVisibility] = React.useState<Record<string, boolean>>({});
  const visibility = props.columnVisibility ?? ownVisibility;
  const rowHeaderKey = (columns.find((column) => column.isRowHeader) ?? columns[0])?.key;
  // A column's `value` (its sort and search text) also names the row when the row header draws a link or a badge.
  const shownColumns = React.useMemo(
    () =>
      columns
        .filter((column) => column.key === rowHeaderKey || visibility[column.key] !== false)
        .map((column) => {
          const value = column.value;
          return column.textValue || !value ? column : { ...column, textValue: (row: T) => String(value(row) ?? "") };
        }),
    [columns, rowHeaderKey, visibility],
  );
  const hideable = columns.filter((column) => column.isHideable && !column.isActions && column.key !== rowHeaderKey);
  const setVisibility = (next: Record<string, boolean>) => {
    if (props.columnVisibility === undefined) setOwnVisibility(next);
    props.onColumnVisibilityChange?.(next);
  };

  // Server data.
  const [reload, setReload] = React.useState(0);
  // `forView` is the view a result answered: a stale result (the moment after Back restores another view)
  // never decides anything about the new one.
  const [server, setServer] = React.useState<{ status: "loading" | "ready" | "error"; result?: DataTableResult<T>; forView?: string }>({ status: "loading" });
  const viewKey = JSON.stringify(view);
  const queryRef = React.useRef(props.query);
  queryRef.current = props.query;
  const isServer = props.query !== undefined;
  React.useEffect(() => {
    if (!isServer) return;
    const controller = new AbortController();
    setServer((previous) => ({ ...previous, status: "loading" }));
    Promise.resolve(queryRef.current!({ ...view, search, pageSize }, controller.signal)).then(
      (result) => !controller.signal.aborted && setServer({ status: "ready", result, forView: viewKey }),
      () => !controller.signal.aborted && setServer((previous) => ({ ...previous, status: "error" })),
    );
    return () => controller.abort();
    // `view` is read through `viewKey`.
  }, [isServer, viewKey, search, pageSize, reload]);

  // Client data: searched, filtered and sorted here.
  const collator = React.useMemo(() => new Intl.Collator(intlLocale(locale), { numeric: true, sensitivity: "base" }), [locale]);
  const clientRows = React.useMemo(() => {
    if (isServer) return [];
    let rows = [...(props.rows ?? [])];
    if (search.trim()) rows = rows.filter((row) => matchesQuery(search, ...columns.filter((column) => !column.isActions).map((column) => String(cellValue(row, column) ?? ""))));
    for (const [key, values] of Object.entries(view.filters)) {
      if (!values.length) continue;
      const accessor = filters.find((filter) => filter.key === key)?.value as ((row: T) => string | readonly string[] | null | undefined) | undefined;
      rows = rows.filter((row) => {
        const own = accessor ? accessor(row) : ((row as Record<string, unknown>)[key] as string | null | undefined);
        const list = Array.isArray(own) ? own : [own];
        return list.some((item) => item != null && values.includes(String(item)));
      });
    }
    const sortColumn = view.sort && columns.find((column) => column.key === String(view.sort!.column));
    if (sortColumn) {
      const sign = view.sort!.direction === "descending" ? -1 : 1;
      rows.sort((a, b) => {
        const left = cellValue(a, sortColumn);
        const right = cellValue(b, sortColumn);
        if (typeof left === "number" && typeof right === "number") return (left - right) * sign;
        return collator.compare(String(left ?? ""), String(right ?? "")) * sign;
      });
    }
    return rows;
    // `view` is read through `viewKey`.
  }, [isServer, props.rows, viewKey, search, columns, filters, collator]);
  const virtual = !isServer && clientRows.length > (props.virtualizeAbove ?? 200);
  const total = isServer ? (server.result?.total ?? 0) : clientRows.length;
  // A page past the end (a shared `?page=99`, the last page emptied by a bulk delete) moves to the last page.
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const known = !isServer || (server.status === "ready" && server.forView === viewKey);
  React.useEffect(() => {
    if (known && !virtual && view.page > lastPage) setView({ page: lastPage });
  });
  const pageRows = React.useMemo(
    () => (isServer ? (server.result?.rows ?? []) : virtual ? clientRows : clientRows.slice((view.page - 1) * pageSize, view.page * pageSize)),
    [isServer, server.result, virtual, clientRows, view.page, pageSize],
  );

  // Selection across pages: kept by key, whatever page shows.
  const [selected, setSelected] = React.useState<ReadonlySet<Key>>(new Set());
  // The keys the table gives the rows on this page: a repeated id is suffixed there, so it is here too.
  // Every render, as TableView computes its keys: a row whose id changed in place must not
  // keep a stale key here, or its selection would be filtered out.
  const visibleKeys = new Set(uniqueRowKeys(pageRows.map(rowKey)).keys);
  const onSelectionChange = (keys: Selection) => {
    const next = new Set([...selected].filter((key) => !visibleKeys.has(key)));
    for (const key of keys === "all" ? visibleKeys : keys) if (visibleKeys.has(key)) next.add(key);
    setSelected(next);
  };
  const [pendingAction, setPendingAction] = React.useState<string | null>(null);
  const runBulk = async (action: DataTableBulkAction) => {
    setPendingAction(action.id);
    try {
      await action.onAction([...selected]);
      // Done: the selection goes and the list shows the result.
      setSelected(new Set());
      setReload((n) => n + 1);
    } catch {
      // Failed: the selection and the bar stay so the action can be tried again; the app says what went
      // wrong (its `onAction` toasts the reason), the table never swallows it into an unhandled rejection.
    } finally {
      setPendingAction(null);
    }
  };

  const isFiltered = Boolean(search.trim()) || Object.values(view.filters).some((values) => values.length > 0);
  const clearFilters = () => {
    clearTimeout(searchTimer.current);
    setSearchInput("");
    setView({ search: "", filters: {} });
  };
  const status = isServer ? server.status : "ready";
  const isLoading = isServer ? status === "loading" : Boolean((props as { isLoading?: boolean }).isLoading);
  // A refetch that failed while rows were showing keeps them, under a banner, instead of the full error state.
  const refreshFailed = status === "error" && Boolean(server.result?.rows.length);
  const retry = () => setReload((n) => n + 1);
  // After a failed refresh the pager shows the page of the rows still on screen, so it can lead back from there.
  const shownPage = refreshFailed && server.forView ? (JSON.parse(server.forView) as DataTableView).page : view.page;

  const empty = () =>
    isFiltered ? (
      <EmptyState
        size="small"
        icon="search-x"
        title={tableNoResultsLabel(locale)}
        primaryAction={<Button size="small" onPress={clearFilters}>{tableClearFiltersLabel(locale)}</Button>}
      />
    ) : (
      emptyState ?? <EmptyState size="small" icon="inbox" title={tableEmptyLabel(locale)} />
    );

  return (
    <section data-slot="data-table" aria-busy={isLoading || undefined} className="flex min-w-0 flex-col gap-ds-150">
      {selected.size > 0 && bulkActions.length > 0 ? (
        <BulkBar
          aria-label={tableSelectedLabel(locale)}
          selectedCount={selected.size}
          onClear={() => setSelected(new Set())}
          actions={bulkActions.map((action) => (
            <Button key={action.id} size="small" isPending={pendingAction === action.id} isDisabled={pendingAction !== null} onPress={() => void runBulk(action)}>
              {action.label}
            </Button>
          ))}
        />
      ) : (
        <Toolbar aria-label={tableToolsLabel(locale)}>
          {showSearch && (
            // Full width where the rows are cards (phones), a fixed width beside the filters above that.
            <div data-slot="data-table-search" className={cn("w-56 max-w-full", collapseBelow && SEARCH_WIDTH[collapseBelow])}>
              <SearchField
                aria-label={searchLabel ?? tableSearchLabel(locale)}
                placeholder={searchPlaceholder ?? searchLabel ?? tableSearchLabel(locale)}
                size="small"
                value={searchInput}
                onChange={onSearch}
                onSubmit={commitSearch}
                onClear={() => commitSearch("")}
              />
            </div>
          )}
          {filters.map((filter) => {
            const values = view.filters[filter.key] ?? [];
            if (filter.selectionMode === "single") {
              const current = filter.options.find((option) => option.id === values[0]);
              return (
                <Menu
                  key={filter.key}
                  aria-label={filter.label}
                  placement="bottom start"
                  selectionMode="single"
                  selectedKeys={[current ? current.id : FILTER_ALL]}
                  onSelectionChange={(keys) => {
                    const key = keys === "all" ? FILTER_ALL : String([...keys][0] ?? FILTER_ALL);
                    setView({ filters: { ...view.filters, [filter.key]: key === FILTER_ALL ? [] : [key] } });
                  }}
                  items={[{ id: FILTER_ALL, label: tableFilterAllLabel(locale) }, ...filter.options.map((option) => ({ id: option.id, label: option.label }))]}
                  trigger={
                    <Button size="small" variant={current ? "default" : "subtle"} iconBefore="filter">
                      {current ? `${filter.label} · ${current.label}` : filter.label}
                    </Button>
                  }
                />
              );
            }
            return (
              <Menu
                key={filter.key}
                aria-label={filter.label}
                placement="bottom start"
                selectionMode="multiple"
                selectedKeys={values}
                onSelectionChange={(keys) => setView({ filters: { ...view.filters, [filter.key]: keys === "all" ? filter.options.map((option) => option.id) : [...keys].map(String) } })}
                items={filter.options.map((option) => ({ id: option.id, label: option.label }))}
                trigger={
                  <Button size="small" variant={values.length ? "default" : "subtle"} iconBefore="filter">
                    {values.length ? `${filter.label} · ${values.length}` : filter.label}
                  </Button>
                }
              />
            );
          })}
          {toolbarStart}
          <ToolbarSpacer />
          {toolbarEnd}
          {hideable.length > 0 && (
            <Menu
              aria-label={tableColumnsLabel(locale)}
              selectionMode="multiple"
              selectedKeys={hideable.filter((column) => visibility[column.key] !== false).map((column) => column.key)}
              onSelectionChange={(keys) => {
                const shown = keys === "all" ? new Set(hideable.map((column) => column.key)) : new Set([...keys].map(String));
                setVisibility(Object.fromEntries(hideable.map((column) => [column.key, shown.has(column.key)])));
              }}
              items={hideable.map((column) => ({ id: column.key, label: column.header }))}
              trigger={
                <Button size="small" variant="subtle" iconBefore="columns-3">
                  {tableColumnsLabel(locale)}
                </Button>
              }
            />
          )}
        </Toolbar>
      )}

      {refreshFailed && (
        <Banner
          tone="danger"
          title={tableRefreshFailedLabel(locale)}
          actions={
            <Button size="small" iconBefore="rotate-cw" onPress={retry}>
              {retryLabel(locale)}
            </Button>
          }
        >
          {tableRefreshFailedHintLabel(locale)}
        </Banner>
      )}
      {status === "error" && !refreshFailed ? (
        <div data-slot="data-table-error" className={cn("rounded-ds-large bg-ds-surface-raised py-ds-400 shadow-ds-raised", surfaceRadiusClass(radius))}>
          <EmptyState
            size="small"
            tone="danger"
            icon="cloud-off"
            announce
            title={tableLoadFailedLabel(locale)}
            description={tableLoadFailedHintLabel(locale)}
            primaryAction={
              <Button size="small" iconBefore="rotate-cw" onPress={retry}>
                {retryLabel(locale)}
              </Button>
            }
          />
        </div>
      ) : (
        <TableView
          component="DataTable"
          radius={radius}
          isLoading={isLoading}
          collapseBelow={collapseBelow}
          renderCollapsedRow={renderCollapsedRow}
          aria-label={label}
          columns={shownColumns}
          rows={pageRows}
          rowKey={rowKey}
          selectionMode={bulkActions.length ? "multiple" : "none"}
          selectedKeys={[...selected].filter((key) => visibleKeys.has(key))}
          onSelectionChange={onSelectionChange}
          sortDescriptor={view.sort}
          onSortChange={(sort) => setView({ sort })}
          density={density}
          onRowAction={onRowAction}
          emptyState={empty()}
          virtual={virtual ? { height: (props as { height?: number }).height ?? 480 } : undefined}
        />
      )}

      {!virtual && (status !== "error" || refreshFailed) && total > 0 && (
        <Pagination
          page={shownPage}
          pageSize={pageSize}
          total={total}
          onPageChange={(page) => setView({ page })}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={pageSizeOptions ? (size) => setView({ pageSize: size }) : undefined}
          formatRange={formatRange}
        />
      )}
    </section>
  );
}
