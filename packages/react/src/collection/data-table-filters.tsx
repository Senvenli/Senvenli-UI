"use client";

import * as React from "react";
import { useLocale, type SortDescriptor } from "react-aria-components";

import { Button } from "../action/button";
import { ValueFrame } from "../action/value-frame";
import { Field } from "../form/field";
import { clearLabel, selectedCountLabel, tableActiveFiltersLabel, tableFilterAllLabel, tableFiltersLabel, tableShowResultsLabel, tableSortByLabel, tableSortLabel } from "../i18n";
import { Drawer } from "../overlay/drawer";
import { Menu } from "../overlay/floating";
import { DialogTrigger } from "../overlay/overlay-base";
import { TagGroup } from "../selection/tag-group";
import type { DataTableFilter, DataTableOptionsFilter } from "./data-table";
import { SORT_ICON } from "./table";
import { DateRangeFilterControl, dateRangeText, isDateRangeFilterValue } from "./data-table-range";

type FilterValues = Readonly<Record<string, readonly string[]>>;

/** A single-choice filter's "All" item: no filter. Not an option id an app would use. */
const FILTER_ALL = "\u0000all";

/** A DataTable's filters, one control each: in the toolbar, or (`size="medium"`, labels above) in the phone's panel. */
export function FilterControls({ filters, values, labelAbove, size = "small", onChange }: {
  filters: readonly DataTableFilter[];
  values: FilterValues;
  /** The label is drawn above the control, which then shows only its value. */
  labelAbove: boolean;
  size?: "small" | "medium";
  onChange: (key: string, values: string[]) => void;
}) {
  const { locale } = useLocale();
  return filters.map((filter) => {
    const chosen = values[filter.key] ?? [];
    if (filter.type === "dateRange") {
      return (
        <DateRangeFilterControl
          key={filter.key}
          label={filter.label}
          labelAbove={labelAbove}
          size={size}
          granularity={filter.granularity ?? "day"}
          presets={filter.presets}
          value={chosen[0]}
          onChange={(next) => onChange(filter.key, next ? [next] : [])}
        />
      );
    }
    if (filter.selectionMode === "single") {
      const current = filter.options.find((option) => option.id === chosen[0]);
      const menu = (
        <Menu
          key={filter.key}
          aria-label={filter.label}
          placement="bottom start"
          selectionMode="single"
          selectedKeys={[current ? current.id : FILTER_ALL]}
          onSelectionChange={(keys) => {
            const key = keys === "all" ? FILTER_ALL : String([...keys][0] ?? FILTER_ALL);
            onChange(filter.key, key === FILTER_ALL ? [] : [key]);
          }}
          items={[{ id: FILTER_ALL, label: tableFilterAllLabel(locale) }, ...filter.options.map((option) => ({ id: option.id, label: option.label }))]}
          trigger={
            labelAbove ? (
              <Button size={size} variant="field" iconAfter="chevron-down">
                <ValueFrame className={FILTER_VALUE_MAX} texts={[tableFilterAllLabel(locale), ...filter.options.map((option) => option.label)]}>
                  {current ? current.label : tableFilterAllLabel(locale)}
                </ValueFrame>
              </Button>
            ) : (
              <Button size="small" variant={current ? "default" : "subtle"} iconBefore="filter">
                {current ? `${filter.label} · ${current.label}` : filter.label}
              </Button>
            )
          }
        />
      );
      return labelAbove ? <Field key={filter.key} label={filter.label}>{menu}</Field> : menu;
    }
    const menu = (
      <Menu
        key={filter.key}
        aria-label={filter.label}
        placement="bottom start"
        selectionMode="multiple"
        selectedKeys={chosen}
        onSelectionChange={(keys) => onChange(filter.key, keys === "all" ? filter.options.map((option) => option.id) : [...keys].map(String))}
        items={filter.options.map((option) => ({ id: option.id, label: option.label }))}
        trigger={
          labelAbove ? (
            <Button size={size} variant="field" iconAfter="chevron-down">
              <ValueFrame className={FILTER_VALUE_MAX} texts={multiValueTexts(filter, locale)}>
                {multiValueLabel(filter, chosen, locale)}
              </ValueFrame>
            </Button>
          ) : (
            <Button size="small" variant={chosen.length ? "default" : "subtle"} iconBefore="filter">
              {chosen.length ? `${filter.label} · ${chosen.length}` : filter.label}
            </Button>
          )
        }
      />
    );
    return labelAbove ? <Field key={filter.key} label={filter.label}>{menu}</Field> : menu;
  });
}

/** One chosen value: "Status: Open". A range that is not one (a hand-edited URL) filters nothing and is left out. */
function activeValues(filters: readonly DataTableFilter[], values: FilterValues, locale: string) {
  return filters.flatMap((filter) =>
    (values[filter.key] ?? []).flatMap((value) => {
      const item = (text: string) => [{ id: JSON.stringify([filter.key, value]), key: filter.key, value, label: `${filter.label}: ${text}` }];
      if (filter.type === "dateRange") return isDateRangeFilterValue(value) ? item(dateRangeText(value, filter.granularity ?? "day", locale)) : [];
      return item(filter.options.find((option) => option.id === value)?.label ?? value);
    }),
  );
}

/** The panel's fields fill its width: the value starts at one end, the icon sits at the other. */
const PANEL_FIELDS =
  "flex flex-col gap-ds-200 [&_[data-variant=field]]:w-full [&_[data-variant=field]>[data-slot=button-content]]:w-full " +
  "[&_[data-slot=button-value-frame]]:max-w-none [&_[data-slot=button-value-frame]]:grow";

/**
 * The filters behind one button on a phone. The panel works on its own copy: only "Show results" hands it over, so the
 * list behind it never reloads unseen; closing it any other way changes nothing.
 */
export function FilterPanelButton({ ref, filters, values, isOpen, onOpenChange, onApply }: {
  ref: React.Ref<HTMLButtonElement>;
  filters: readonly DataTableFilter[];
  values: FilterValues;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onApply: (values: Record<string, string[]>) => void;
}) {
  const { locale } = useLocale();
  const count = activeValues(filters, values, locale).length;
  // What the panel changed since it opened, by filter.
  const [draft, setDraft] = React.useState<Record<string, string[]>>({});
  const open = (next: boolean) => {
    if (next) setDraft({});
    onOpenChange(next);
  };
  const apply = () => {
    const changed = Object.entries(draft).filter(([key, next]) => JSON.stringify(next) !== JSON.stringify(values[key] ?? []));
    // Nothing changed: no new view, so the list keeps its page.
    if (changed.length) onApply(Object.fromEntries(changed));
    onOpenChange(false);
  };
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={open}>
      <Button ref={ref} size="small" variant={count ? "default" : "subtle"} iconBefore="filter" data-slot="data-table-filters">
        {count ? `${tableFiltersLabel(locale)} · ${count}` : tableFiltersLabel(locale)}
      </Button>
      <Drawer
        position="bottom"
        sheetHeight="content"
        title={tableFiltersLabel(locale)}
        footer={
          <>
            <Button variant="subtle" onPress={() => setDraft(Object.fromEntries(filters.map((filter) => [filter.key, []])))}>
              {clearLabel(locale)}
            </Button>
            <Button variant="primary" onPress={apply}>{tableShowResultsLabel(locale)}</Button>
          </>
        }
      >
        <div className={PANEL_FIELDS}>
          <FilterControls filters={filters} values={{ ...values, ...draft }} labelAbove size="medium" onChange={(key, next) => setDraft((current) => ({ ...current, [key]: next }))} />
        </div>
      </Drawer>
    </DialogTrigger>
  );
}

const DIRECTIONS = ["ascending", "descending"] as const;

/** Sorting while the rows are cards: each sortable column, ascending and descending. */
export function SortMenu({ columns, sort, onChange }: {
  columns: readonly { key: string; header: string }[];
  sort: SortDescriptor | undefined;
  onChange: (sort: SortDescriptor) => void;
}) {
  const { locale } = useLocale();
  const current = sort && columns.find((column) => column.key === String(sort.column));
  const choices = columns.flatMap((column) =>
    DIRECTIONS.map((direction) => ({ id: `${direction}:${column.key}`, column: column.key, direction, label: tableSortByLabel(locale, column.header, direction), icon: SORT_ICON[direction] })),
  );
  return (
    <Menu
      aria-label={tableSortLabel(locale)}
      placement="bottom start"
      selectionMode="single"
      selectedKeys={current ? [`${sort.direction}:${current.key}`] : []}
      onSelectionChange={(keys) => {
        // Choosing the current order again empties the selection: nothing to change.
        const choice = keys === "all" ? undefined : choices.find((item) => keys.has(item.id));
        if (choice) onChange({ column: choice.column, direction: choice.direction });
      }}
      items={choices.map(({ id, label, icon }) => ({ id, label, icon }))}
      trigger={
        <Button size="small" variant="subtle" iconBefore={current ? SORT_ICON[sort.direction] : undefined} data-slot="data-table-sort">
          {tableSortLabel(locale, current?.header)}
        </Button>
      }
    />
  );
}

/** What is chosen, above the rows: a tag for each value, removable one by one or all at once. */
export function ActiveFilters({ filters, values, onChange }: {
  filters: readonly DataTableFilter[];
  values: FilterValues;
  /** The filters that changed, and whether none is left. */
  onChange: (values: Record<string, string[]>, isEmpty: boolean) => void;
}) {
  const { locale } = useLocale();
  const active = activeValues(filters, values, locale);
  if (active.length === 0) return null;
  return (
    // The label names the tags for screen readers; the button above says the same to the eye.
    <div data-slot="data-table-active-filters" className="relative min-w-0 [&_[data-slot=tag-group-label]]:sr-only">
      <TagGroup
        label={tableActiveFiltersLabel(locale)}
        items={active.map(({ id, label }) => ({ id, label }))}
        clearAllFrom={2}
        onRemove={(ids) => {
          const gone = new Set(ids);
          const left = active.filter((item) => !gone.has(item.id));
          const touched = new Set(active.filter((item) => gone.has(item.id)).map((item) => item.key));
          onChange(Object.fromEntries([...touched].map((key) => [key, left.filter((item) => item.key === key).map((item) => item.value)])), left.length === 0);
        }}
      />
    </div>
  );
}

/** The widest a filter's value gets with its label above: the button still fits a 320px phone. */
const FILTER_VALUE_MAX = "max-w-56";

/** Every text `multiValueLabel` can give: "All", each option, and each count from 2 up to all of them. */
function multiValueTexts(filter: DataTableOptionsFilter, locale: string): string[] {
  return [
    tableFilterAllLabel(locale),
    ...filter.options.map((option) => option.label),
    ...filter.options.slice(1).map((_, index) => selectedCountLabel(locale, index + 2)),
  ];
}

/** A multi-select filter's value with its label above: none "All", one its option's label, more "3 selected". */
function multiValueLabel(filter: DataTableOptionsFilter, values: readonly string[], locale: string): string {
  if (values.length === 0) return tableFilterAllLabel(locale);
  if (values.length === 1) return filter.options.find((option) => option.id === values[0])?.label ?? selectedCountLabel(locale, 1);
  return selectedCountLabel(locale, values.length);
}
