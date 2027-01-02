# Changelog

## 0.4.21 (2027-01-02)

Changes you will see without changing your code:

- `@senvenli/react` DataTable on a phone: the "Sort" button looks like a button and has an icon. It is not shown over an
  empty list.
- `@senvenli/react` Four English texts are shorter sentences without a semicolon: the Sparkline summary, two DataTable
  loading errors and the ImageCropper's size warning. If a test of yours quotes one of them, change it there.

New:

- `@senvenli/react` Table and DataTable: `cardPlace` on a column puts its value in a place of its own when the rows become
  cards. `"end"` stands beside the name, `"status"` and `"meta"` share the line under it, `"text"` takes a full line. A
  long name wraps on such a card. Columns without it keep their label and value.
- `@senvenli/react` DescriptionList: `align="end"` puts the values against the far edge, and `isTotal` on an item sets the
  sum apart.
- `@senvenli/react` Icon: `tile="square"` or `"circle"` gives it a tinted ground.
- `@senvenli/react` VisuallyHidden: `live="polite"` or `"assertive"` reads a change aloud.
- `@senvenli/react` Text: `maxLines`, from 2 to 5.
- `@senvenli/react` GridList rows: `variant="flat"` leaves only the rules between the rows.

If you use `registerLocalWords`: your function now also gets the calendar's weekday headings, the dates of a DataTable
range filter and the parts of a date field. For those parts it gets the type as a third argument (`"day"`, `"month"`,
`"minute"`, `"literal"`), so "02" can lose its zero as a day and keep it as minutes. The type is exported as `LocalWords`.

- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change of their own; released at the same version.

## 0.4.20 (2027-01-01)

Changes you will see without changing your code:

- `@senvenli/react` Dialog on a phone (below 640px): it fills the screen as soon as it holds a field to fill in, with its
  header and footer in place. A search field, a checkbox or the field to type a name to confirm keeps it small. It never
  changes size while it is open. `phoneLayout="fullscreen"` or `"centered"` sets it yourself, for example when the fields
  load later.
- `@senvenli/react` DataTable on a phone: three or more filters stand behind a "Filters" button, which opens a panel from
  the bottom. What you choose there, and "Clear", applies with "Show results"; the button counts the filters applied.
- `@senvenli/react` DataTable on a phone: where the rows become cards, a "Sort" menu offers the sortable columns.
- `@senvenli/react` FunnelChart below 400px of its own width: each step's name stands above its bar, which then has the
  full width.

If you register your own language, add the new strings `tableFilters`, `tableActiveFilters`, `tableShowResults`,
`tableSort`, `tableSortedBy`, `tableSortAscending` and `tableSortDescending`.

Fixed:

- `@senvenli/react` Menu and ContextMenu: choosing an item in a submenu runs `onAction`; it did nothing. `disabledKeys`
  reaches submenus too.
- `@senvenli/react` PageHeader with `back`: the arrow and the title's first line share one middle; the title stood 4px
  higher. The bar keeps its height.
- `@senvenli/react` Meter, ProgressBar and ProgressCircle: "38 / 50" keeps its order on a right-to-left page.
- `@senvenli/react` Form: a form in a dialog opened from another form no longer submits or resets that one, and takes over
  none of its props (`id`, `onSubmit`, `action`).
- `@senvenli/react` DatePicker with `granularity="hour"`: "Today" keeps the time; it broke the page. In every DatePicker
  "Today" is off when today is out of bounds or unavailable.
- `@senvenli/react` ScatterChart with an `emptyState` of its own shows its data.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change of their own; released at the same version.

## 0.4.19 (2026-12-27)

Changes you will see without changing your code:

- `@senvenli/react` ImageCropper in a Dialog without actions of its own: its buttons stand in the dialog's footer.
  Pass `secondaryAction={null}` to leave out the Dialog's default button. With actions of its own, and outside a
  Dialog, nothing changes.
- `@senvenli/react` BarChart with `type="percent"`: the axis has even steps, 0, 25, 50, 75 and 100%, or 0, 50 and 100%
  where there is little room. It could show 0, 35, 70 and 100%.
- `@senvenli/react` TagGroup and ThemeSwitcher on touch screens: the remove button of a tag and the three theme buttons
  are easier to hit. Their touch area is larger and invisible; nothing grows or moves.

New:

- `@senvenli/react` StatGroup: `variant="flat"` puts the figures on the page itself, without a surface, a shadow or
  lines; two stand side by side on a phone.
- `@senvenli/react` BarList: `minRows` keeps the room of that many rows while the list loads, with fewer rows and when
  it is empty, so nothing below it moves. "Show all" counts as one row.
- `@senvenli/react` AreaChart, LineChart and BarChart: `axisValueFormatter` words the value axis apart from
  `valueFormatter`, for example "60" on the axis and "60 · 50%" at the bar and in the tooltip.
- `@senvenli/react` Banner: `live` sets how a screen reader announces it, `"assertive"`, `"polite"` or `"off"`. Left out,
  the tone decides as before. Use `"off"` for a banner that stands on every page. A floating banner does not take it.
- `@senvenli/react` Carousel: `image` takes your app's own image component, as ImageViewer does, and `labels` words the
  previous and next buttons, "go to" and the position.
- `@senvenli/react` GridListItem: `titleDir` sets the title's own direction. A phone number or a code takes `"ltr"` and
  keeps its order on a right-to-left page.

Fixed:

- `@senvenli/react` Tabs in a narrow row: the selected tab scrolls into view also when the app draws its tabs anew at
  that moment.
- `@senvenli/react` TextArea: `minRows={1}` starts as one line. It was two lines high.
- `@senvenli/react` DateField and TimeField: a value outside `minValue` or `maxValue` is explained in the app's language,
  as DatePicker does. If you register your own language, add the new strings `timeMin` and `timeMax`, each with
  `{time}`; without them React Aria's text stays.
- `@senvenli/react` DateField with `granularity="month"`: a minimum later in a month, such as 15 March, lets that whole
  month through. March was refused.
- `@senvenli/react` locale aliases: with both `me` and `sr` registered, a Montenegrin DataTable sorted Č, Š and Ž as C,
  S and Z, and dates could come out in Cyrillic.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change of their own; released at the same version.

## 0.4.18 (2026-12-25)

Changes you will see without changing your code:

- `@senvenli/react` Checkbox, Radio, Switch, DropZone, ColorPicker and the selection checkbox of Table and GridList:
  each keeps its visually hidden parts inside itself. In a scroll area without a position, as in another library's
  dialog, the hidden input was placed against the overlay behind it: ticking a box low in a long form then scrolled the
  whole dialog out of view. Senvenli's own Dialog and Drawer have not done this since 0.4.13.

## 0.4.17 (2026-12-24)

Changes you will see without changing your code:

- `@senvenli/react` Toolbar: it is flat, without a surface, a shadow or padding, so its first and last control line up
  with the edges of the table below. `variant="raised"` gives the old look, for controls that float over content.
- `@senvenli/react` DataTable: search and filters sit flat on the page. The bulk bar takes the toolbar's place without
  moving the rows, also with `labels="above"` and on phones. The rows can still move down when the bar needs two lines
  over a one-line toolbar, as on a very narrow phone. While rows are selected the toolbar stays in the page, hidden and
  inert: a test that looks its controls up by text or label finds them, one that asks by role does not.
- `@senvenli/react` BulkBar: the clear button keeps the end of the first line, and only the actions wrap.

## 0.4.16 (2026-12-23)

"Phones" below means screens narrower than 640px.

Changes you will see without changing your code:

- `@senvenli/react` Dialog, AlertDialog and Drawer: the header and the footer are bands with a line and a light tint, on
  every screen size. AlertDialog's description is now in its own part between them (`alert-dialog-body`) and scrolls
  when it is long.
- `@senvenli/react` action rows (the footers of Dialog, AlertDialog, Drawer, Card, Form and ImageCropper, and
  EmptyState's actions): buttons that do not fit side by side stack at one width, with the main action on top. On phones
  a row of buttons fills its width.
- `@senvenli/react` PageHeaderBar on phones: a page with `back` has one row, without the menu button; a page without
  `back` has the menu button and the actions first, then the title and the whole description at full width.
- `@senvenli/react` on phones: field text is 16px, so iPhone Safari does not zoom in; menu items, options, command rows
  and sidebar rows are 44px high; the small Drawer fills the screen; Pagination leaves out the rows-per-page choice.
- `@senvenli/react` Toolbar and DataTable with `labels="above"` on phones: every field takes a full row, and the buttons
  share a row and fill it. A DataTable's search is full width there with either `labels`.
- `@senvenli/react` DataTable: a new search, filter, page size or `queryKey` clears the selection, so a bulk action
  cannot reach rows that are no longer in the list.
- `@senvenli/tokens`: the selected segment in dark mode is calmer, and its label has more contrast (4.65 to 6.97).

New:

- `@senvenli/react` ActionGroup: the same action row for your own buttons, with `align` `"end"` (default), `"start"` or
  `"center"`.
- `@senvenli/react` PageHeader: actions as data with `primaryAction` and `secondaryActions`, and `status`. On phones the
  main action is an icon and several others go behind three dots; `hideOnPhone` leaves one out there, `actionsLabel`
  names the three dots, and `phoneDescription="hidden"` hides the description. `actions` works as before. If you
  register your own language, add the new string `moreActions`.
- `@senvenli/react` Stat: `helpIcon` picks the icon of the help button (default `info`).

Fixed:

- `@senvenli/react` ComboBox with `loadItems`: it asks once typing pauses, not on every key. A failed search shows an
  error and Try again instead of the previous text's rows.
- `@senvenli/react` Autocomplete: only typing searches; a value it starts with, or one your app sets, does not.
- `@senvenli/react` `toast.promise`: the toast closes after success, waits while hovered or focused, and shows a failure
  when the work throws before it returns a promise.
- `@senvenli/cli`, `@senvenli/mcp`: no change of their own; released at the same version.

## 0.4.15 (2026-12-23)

- `@senvenli/react`: the `lucide-react` peer range is now `>=1.34.0 <1.96.0` (was `<1.93.0`), tested on 1.34.0 and
  1.95.0. Between 1.92.0 and 1.95.0 Lucide removed, renamed and redrew nothing; it added seven icons.
- Docs: the site draws with lucide-react 1.95.0.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.14 (2026-12-22)

- `@senvenli/react` FieldGroup (new): joins fields into one frame, such as a search bar of text, select and date with
  the action at the end. Each field keeps its own label; error messages show under the group, each still tied to its
  own field. `columns` sets the segment widths, `stackBelow` (`"30rem"`, `"40rem"` default, `"48rem"`, or `false`)
  stacks the segments when the group itself gets narrow, and `size`, `variant`, `radius` and `isDisabled` apply to
  every field. FieldGroup fills its parent's width, also as a direct flex item. Inside a wrapper that sizes to its
  content (`w-fit`, inline-block, a centred stack's child) it has no width of its own, so give that wrapper a width.
- `@senvenli/react` PhoneField: `labels.countryName(code)` names the countries in the app's own words, for a language
  the browser's `Intl` does not carry or a house spelling. The name is used on the country button, in the list, in the
  search and for the sort; without it, nothing changes.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.13 (2026-12-18)

- `@senvenli/react` Dialog, Drawer and NavPanel's phone menu: in a long form only the body scrolls; the header and
  footer stay in view. The overlay itself could scroll before, because the hidden inputs of Select and Checkbox were
  placed against it.
- `@senvenli/react` DataTable: a bulk action can turn its spinner off with `showSpinner: false`, for an action that opens
  a dialog. The label stays, a second press does nothing, and the other actions stay disabled until it settles.
- `@senvenli/react` DataTable: `ref.current.deselect(keys)` takes rows the app removed itself (for example from a row
  menu) out of the selection. Rows picked on other pages stay selected.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.12 (2026-12-16)

- `@senvenli/react` Icon: icons that newer Lucide 1.x versions renamed draw again. With lucide-react 1.92.0, 77 names
  (`trash-2`, `building-2`, `triangle-alert`...) showed an empty box, also inside the design system's own components.
- `@senvenli/react`: the `lucide-react` peer range is now `>=1.34.0 <1.93.0` (was `^1.34.0`). Lucide renames icons in
  minor releases, so a version we have not tested is an install error instead of missing icons. If you use
  lucide-react 1.93 or later, move to 1.92.x.
- Moving your app from lucide-react 1.34.0 to 1.92.0 redraws about 150 icons, most of them slightly. Lucide also
  swapped the drawings of `flip-horizontal-2` and `flip-vertical-2`; swap the names if you use them.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.11 (2026-12-15)

- `@senvenli/react` DataTable: with `labels="above"`, a filter button keeps the width of the longest text it can show
  ("All", every option, "2 selected"), so the toolbar no longer shifts with the choice. A value over 14rem is cut with
  an ellipsis. The date-range filter reserves a two-sided range and is cut only on phones. Filters that name
  themselves (`inline`) are unchanged.
- `@senvenli/react` Pagination: the page-size button keeps the width of its widest size.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.10 (2026-12-15)

- `@senvenli/react` toast: the close button, and an action beside the text, line up with the title. They are
  centred on the title's first line like the icon, so a title-only toast is one line tall; with a description or a
  two-line title they stay on the first line.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.9 (2026-12-15)

- `@senvenli/react` toast: `actionPlacement` is now `"inline"` (default: the action beside the text), `"below-start"`
  or `"below-end"` (under the message, so the caller picks the side). `"below-start"` lines the action's label up
  with the title; both mirror in RTL. The 0.4.8 names keep working: `"end"` is `"inline"`, `"below"` is `"below-end"`.
- Docs: Toast "The action below, at the start"; the action-below example uses `"below-end"`.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.8 (2026-12-13)

- `@senvenli/react` FormRow: `layout="inline"`, a labelled control row (a filter bar, an inline form). Any number of
  fields and actions in one row: labels on one line, controls on the next, each hint or error under its own control
  (subgrid), so a two-line label moves every control together and a message moves nothing else. A child without a
  label (a Button, a ButtonGroup) sits on the control line; `size` reaches every control; it wraps down to one
  column. A group named by `aria-label`. The default (`columns`) is unchanged.
- `@senvenli/react` Field: the library fields' label (text-body, medium) and a 4px gap, so mixed rows line up.
  Around a Menu or Popover, Field names the trigger by the label and its value (aria-labelledby) and describes it
  by the hint or error; a click on the label focuses it.
- `@senvenli/react` DataTable, Toolbar: `labels="above"`. The search box and every filter carry a visible label above
  them, and a filter button then shows only its value ("All", an option, "3 selected", a range); the toolbar lines
  its controls up along their bottom edge, so Columns and app actions sit level with them. The default (`inline`)
  is unchanged.
- `@senvenli/react` toast: `actionPlacement` (`"end"` by default; `"below"`): the title and description keep the
  toast's full width and the action sits under them at the inline end; the close button stays in the corner.
- Docs: Form "A labelled control row", DataTable "Labels above the controls", Toast "The action below the message".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.7 (2026-12-09)

- `@senvenli/react` Drawer, toast: a toast no longer covers an open Drawer's footer. A Drawer at the end or the
  bottom with a footer tells the toast region its footer's height while open, and toasts sit above it, as they
  already do above a floating banner. Nested drawers keep the largest footer. No new API.
- `@senvenli/react` DataTable: when the selection clears (the bulk bar's Clear button, or a bulk action that
  succeeded), focus goes back to the rows (the row focused last) instead of falling to the page. Without a grid it
  goes to the toolbar's first control. Focus the user moved elsewhere meanwhile is left alone.
- `@senvenli/react` toast: `onClose`, called once when a toast leaves for any reason: its time ran out, it was
  dismissed, or its action ran (after the action). The shortcuts take it too.
- Docs: Toast "Undo, then commit on close".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.6 (2026-12-08)

- `@senvenli/react` Table, DataTable: a column's `width` now caps its body cells, not only its header. A value with a
  `description` no longer widens the column past its width: both lines end in an ellipsis. Plain text wraps inside the
  width, a long unbroken word too. Lengths and percents both work. Actions columns, columns without `width` and
  virtualized tables are unchanged.
- Docs: Table "Column width".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.5 (2026-12-08)

- `@senvenli/react` PageHeader: `back` (`{ href, label, onPress? }`), a subtle icon-only button before the title that
  leads one level up, for a record page without a breadcrumb trail. The button is a link named by `label`, shown as its
  tooltip; the arrow mirrors in right-to-left pages; it goes through the provider's router, or `onPress` handles it.
  `back` and `breadcrumbs` are one or the other: the types refuse both, and given both in plain JavaScript the
  breadcrumbs win with a development warning. New type export: `PageHeaderBack`.
- Docs: PageHeader "A way back".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.4 (2026-12-08)

- `@senvenli/react` AreaChart, LineChart, BarChart, ComposedChart: `colors`, a chart token per series key, for
  series whose color carries meaning (`{ new: "chart-1", expansion: "chart-1-subtle", churned: "chart-neutral-bold" }`;
  as shadcn and HeroUI ChartConfig, Tremor `colors`). A series left out keeps its color from the order; the legend,
  the tooltip and the table follow. Token names only, never hex. Stacked bars given `colors` keep a 1px surface edge
  between parts. An unknown key warns once in development. New type export: `ChartColor`.
- `@senvenli/tokens`: three chart tones, derived per theme. `ds-chart-1-subtle` (chart-1 50% into the surface),
  `ds-chart-neutral-bold` (a grey between chart-1 and chart-neutral, apart from both even where the brand is black or
  white) and `ds-chart-neutral-subtle` (chart-neutral 50% into the surface). The tints stay at least 1.5:1 from their
  full color; a light brand such as gold has no tint that reaches 3:1 on the page, so the legend and the table carry
  the values.
- Docs: BarChart "Stacked: Colors with meaning"; the site theme CSS has the three tones.
- `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.3 (2026-12-08)

- `@senvenli/react` Sidebar: `SidebarSearch` (or the Sidebar `search` slot), a search row under the brand that opens
  your command palette (`onPress`); with `shortcut` it shows ⌘K or Ctrl+K and sets `aria-keyshortcuts`. Collapsed, it
  is an icon with a tooltip; in the mobile NavPanel it closes the panel first.
- `@senvenli/react` DatePicker: at `size="small"` a range is one line, "start – end", at the small controls' height,
  so it lines up with a small Select and Button in a toolbar. The Start and End overlines are not shown; the halves
  keep their names. Medium and large are unchanged.
- `@senvenli/react` DatePicker (single and range): `aria-label` in place of `label` where the context names the field
  (a toolbar), as on Select; exactly one of the two is given.
- `@senvenli/react` BarChart: stacked bars diverge by sign (as Recharts `stackOffset="sign"`): positive parts stack up
  from zero and negative parts down, so a negative part no longer draws back over the positive ones. The net total
  stands at the outer end of its own side. Charts with positive parts only are unchanged.
- `@senvenli/react` AreaChart, LineChart, BarChart, ComposedChart: `indexFormatter` names the category axis ticks too,
  as in the tooltip and the table ("Mar 2026" for "2026-03").
- `@senvenli/react` DataTable: no toolbar when nothing would go in it (`showSearch={false}`, no filters, no
  `toolbarStart`/`toolbarEnd`, no hideable columns), in place of an empty strip.
- `@senvenli/react` Tabs: the selected tab is brought into view again when web fonts finish loading, so a row that
  widened after its first layout no longer leaves it cut off.
- Docs: Sidebar "A search row"; DatePicker "A range: In a toolbar"; BarChart "Stacked: Gains and losses".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.2 (2026-12-07)

- `@senvenli/react` fields: focus is the border colour only. A focused Input (and every field frame: text, number,
  date, time, month and range pickers), Select and MultiSelect (focused or open), OTP cell and Button
  `variant="field"` turns its own 1px border the focus colour, with no inner line and no ring. Invalid keeps its 2px
  danger edge and stays red while focused. Other controls keep their 2px inset focus edge.
- `@senvenli/react` DataTable: `ref` gives a `DataTableHandle` whose `reload()` refetches a `query` list's current view
  (same page, sort and filters); the rows stay on screen, dimmed, with no skeleton (as TanStack Query `refetch()`,
  MUI DataGrid `apiRef`).
- `@senvenli/react` DataTable: `queryKey` (query lists), compared by value. When app state the `query` reads changes,
  the list refetches from page 1 with the rows dimmed, in place of a `key` remount (as TanStack Query `queryKey`,
  SWR `key`).
- `@senvenli/react` DataTable: filter `type: "dateRange"` with `granularity` (`day` or `hour`), optional `presets`
  (read when picked) and open sides; with `hour`, an end picked as a day alone starts at 23:59. The view holds one
  value, `filters[key] = ["start~end"]` (local wall-clock ISO), so `useDataTableUrl`, "Clear filters" and Back and
  Forward work unchanged; read it with `parseDateRangeFilter`. `DataTableFilter` is now
  `DataTableOptionsFilter | DataTableDateRangeFilter`; filters without `type` are unchanged. New exports:
  `DataTableHandle`, `DataTableDateRangeFilter`, `DataTableOptionsFilter`, `DataTableDateRange`,
  `DataTableDateRangePreset`, `parseDateRangeFilter`, `formatDateRangeFilter`.
- `@senvenli/react` DataTable: `noResultsState`, a node or `({ clearFilters }) => node`, for a search or filter that
  leaves no rows ("Nothing waiting"); `emptyState` still covers the unfiltered empty list (as MUI DataGrid
  `noResultsOverlay`).
- Docs: DataTable "A date range, a refetch and app state"; the Tickets example uses `noResultsState`; design rules
  describe the field focus.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.1 (2026-12-06)

- `@senvenli/react` Tabs and TabList: `justify: "start" | "center"` (default `start`, as MUI `centered` and Mantine
  `justify`). The row and its rule stay full width and only the tabs centre; when they do not fit, the row starts at
  its start edge and scrolls (edge fade, selected tab in view), so nothing is cut off. TabList's own value wins over
  the Tabs default; vertical tabs ignore it.
- `@senvenli/react` Tab and `TabItem`: `aria-label`, for a tab whose label is not enough ("Revenue, locked").
- Docs: Tabs "Centred".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.4.0 (2026-12-06)

Breaking:

- `@senvenli/react` Input: the old `variant` prop (the text's look: `text`, `code`, `numeric`) is renamed `textStyle`;
  `variant` now names the field look below, as on every field. Replace `<Input variant="code">` with
  `<Input textStyle="code">`.

Fields:

- `@senvenli/react` field look: `variant: "outlined" | "filled"` on every field (Input, TextArea, the number,
  password, search and phone fields, Select and multi-select, ComboBox, Autocomplete, ColorField, OtpField,
  DateField, TimeField, DatePicker, MonthPicker), `outlined` by default. `filled` is a neutral fill with a soft
  border; its placeholder takes the subtle text step (4.5:1 in dark). `DesignSystemProvider defaults={{ fieldVariant }}`
  (and `ComponentDefaultsProvider`) sets it for every field.
- `@senvenli/react` field labels are 14px in the full text colour (`text-body`, `text-ds-text`), also on ListBox,
  Meter and ProgressBar.
- `@senvenli/react` DateField, TimeField, DatePicker and DateRangePicker take `size` (`small` 32px, `medium` 36px,
  `large` 44px), the scale of the other fields and Button; the provider's `size` default otherwise.
- `@senvenli/react/date` MonthPicker (new): a month shown by its name ("November 2026", in the provider locale) on a
  button that opens the twelve months under a year stepper, with This month and Clear. Nothing is typed; the value
  is the month's first day; `minValue` and `maxValue` count by month; `size`, `variant`, `radius`, `name`,
  `isRequired`, `validate`, `placeholder`, `id`. The field keeps one width as the month changes. DatePicker
  `granularity="month"` (typed) is unchanged.

Actions and navigation:

- `@senvenli/react` Button `variant="field"`: looks like the field beside it (its border, fill and hovered fill
  for the field variant in effect), icon subtle at rest and full on hover, focus as the field's border colour,
  disabled keeps its border; it takes the fields' `size` and `radius` defaults, square when `iconOnly`. The link
  form (`href`) draws the same.
- `@senvenli/react` Tabs: a horizontal row with more tabs than fit fades out at each edge that has more past it
  (mirrored in RTL; `data-overflow-start` / `data-overflow-end`), and keeps the selected tab in view, clear of the
  fade, on mount and on every change. It still scrolls with the scrollbar hidden, never snaps and never becomes a
  select.

Docs and quality:

- Docs: MonthPicker (a month by its name, previous and next month with `variant="field"` Buttons, range, sizes,
  filled, Turkish), Input / Select / DatePicker "Filled", DatePicker "Sizes", Button "Beside a field", Tabs "More
  tabs than fit".
- Site: every docs example is scanned with axe-core, and a visual lab compares every example, light and dark,
  against PNG baselines in a pinned Playwright image (advisory in CI for now).
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.22 (2026-12-04)

- `@senvenli/react` Table and DataTable columns:
  - `textValue` names the row (typeahead) and its card below `collapseBelow` when the row header renders a link or a
    badge; before, such a card was named by its row id. DataTable uses the column's `value` when it is left out.
  - `isActions` marks a row-actions column: its header is read by screen readers only, it never sorts or hides and
    sits at the end at its content's width. Below `collapseBelow` the actions move to the card's top end, beside the
    title, instead of a labelled line; a press there never opens or selects the card. DataTable leaves the column
    out of the column picker and the client search.
- `@senvenli/react` DataTable toolbar:
  - `searchLabel` (the search box's accessible name, "Search" by default) and `searchPlaceholder` (its hint,
    `searchLabel` by default).
  - `DataTableFilter.selectionMode: "single"`: "All" plus one value, kept in the view and the URL like other
    filters (new DS string `tableFilterAll`, "All"); `useDataTableUrl` keeps the first value of a hand-edited URL.
  - `toolbarStart` and `toolbarEnd` put the app's own controls (a Select, a Switch, an Export button) in the
    toolbar row; their state stays the app's.
  - Below `collapseBelow` the search box takes the full width.
- Docs: Table "A link as the row header" and "Row actions"; DataTable "Search label, a single-choice filter and app
  controls".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.21 (2026-12-04)

- `@senvenli/react` radius: more components take `radius` (`none`, `small`, `medium`, `large`, `full`), and frames and
  surfaces also follow the provider default (`DesignSystemProvider defaults={{ radius }}`).
  - Field frames: DateField, TimeField, DatePicker, InputGroup, OtpField (each box), DropZone, TagGroup (tags),
    ColorField, ColorSwatch, ColorSwatchPicker; ButtonGroup passes its `radius` to its buttons; Fab (own prop).
  - Round controls (own prop only, `full` by default): Switch, Slider, ProgressBar, Meter, Avatar (`radius` sets the
    corners over `shape`).
  - Checkbox and CheckboxGroup; `full` stays a rounded square (clamped to `large`). Radio is unchanged.
  - Tabs (boxed look) and SegmentedControl; underline tabs are unchanged.
  - Overlays: Popover, Tooltip, Menu (submenus follow), ContextMenu, HoverCard, Dialog, AlertDialog, Drawer (rounds
    its free edge only), Toast (provider default).
  - Surfaces: Banner, Table, DataTable, GridList tiles, StackList, Carousel, ListBox. On overlays and surfaces `full`
    is the roundest surface corner (`xlarge`), never a pill.
- `@senvenli/react` DataTable: `showSearch={false}` leaves out the search box (the view's search is then ignored);
  `pageSizeOptions` shows the pager's size picker, the picked size is the view's new optional `pageSize` and starts
  again at page 1; `searchDebounce` (300 ms by default) and `searchTrigger` (`"change"` or `"submit"`, Enter only).
  In both modes Enter runs a waiting search at once and clearing the box clears the search.
- `@senvenli/react` useDataTableUrl: `pageSize` and `pageSizeOptions` keep the picked size in the URL as `perPage`
  (the default left out, sizes not offered ignored; `perPage` is now a reserved name); `syncSearch: false` keeps the
  search out of the URL (`q` never written, an old one removed, an incoming one ignored).
- `@senvenli/react` Image: **Fix** a server-rendered picture that failed before the page hydrated showing the
  browser's broken-picture glyph and alt text instead of the icon fallback. On mount the image now checks for a
  finished picture with no pixels (as Avatar does), and the alt text never shows over the tile.
- Docs: `radius` examples on the components above and on Image; a DataTable "Search on Enter, a page-size picker"
  example; the Markdown and JSON links on component and doc pages open the files.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.20 (2026-11-30)

- `@senvenli/react` SpanChart (new): periods on one time axis drawn to scale, one bar per row (rows may overlap),
  with an optional `referenceLine` that splits the axis into a before and an after.
  - Values are numbers on your scale with `valueFormatter`; a period with no `end` runs to the axis end and reads
    "now" (new DS string `chartNow`).
  - Two tones, `neutral` and `brand`, and the usual chart frame with "Show as table" (Period, From, To, Notes).
  - It stacks by its own width on narrow layouts and draws in briefly on mount (off with the chart animation
    setting or reduced motion).
  - Docs: "Product phases" and "A career, drawn to scale".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.19 (2026-11-30)

- `@senvenli/react`: **Fix** a Next.js App Router server component importing `@senvenli/react/display` or
  `/layout` failing at build ("createContext is not a function"). Four modules that create a context (typography,
  split, the brand-link context and the choice size) now start with `"use client"`, and a test keeps every module
  that creates a context or calls a hook that way.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.18 (2026-11-30)

- `@senvenli/react` TextArea: `minRows` and `maxRows`, in lines of the field's own line height, drive the autosize.
  `maxRows="none"` lets the field grow with its content, so the page scrolls instead of a box inside it (a long
  document). Without them the design's 72 / 240px stays. Docs: "A long document".
- Manifests: a prop that takes a number or a few words (`maxRows: number | "none"`, ImageCropper
  `aspectRatio: number | "free"`) now has its schema.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.17 (2026-11-30)

- `@senvenli/tokens`: height tokens `ds-height-small` (20rem), `medium` (30rem) and `large` (40rem), not scaled by
  density. Regenerate a static theme CSS made with the CLI to have them; the components also work without them.
- `@senvenli/react` layout:
  - `minHeight` from that scale on Box, Stack, SplitPane and Grid. Vertical Stack's `minHeight` is `"viewport"` or a
    step.
  - `maxWidth` and vertical Stack's `justify` take a value per viewport breakpoint, as Grid's `columns` does:
    `maxWidth={{ base: "small", md: "large" }}`, `justify={{ base: "start", md: "center" }}`.
  - Docs: Stack "Per screen size".
- `@senvenli/react` Card: `maxWidth` (one value or per breakpoint) and `minHeight`, so a sign-in card keeps one height
  across its steps and narrows where its layout folds. Docs: Card "A steady height".
- `@senvenli/react` EmptyState: `autoFocusTitle` moves focus to the title when the state appears (an outcome that
  replaces a form). It needs `headingLevel` and is not for use with `announce`. Docs: "An outcome that takes focus".
- `@senvenli/react` PasswordField (`Input type="password"`): `size`, as on the other fields.
- Manifests: a prop that takes a value or a per-breakpoint object keeps its schema when it comes from several union
  arms (Grid, Card and Stack `maxWidth`).
- `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.16 (2026-11-29)

- `@senvenli/tokens`: width tokens `ds-width-small` (24rem), `medium` (35rem), `large` (55rem) and `xlarge` (75rem),
  not scaled by density. In Tailwind they are `max-w-ds-*`. Regenerate a static theme CSS made with the CLI to have
  them; the components also work without them.
- `@senvenli/react` layout: `maxWidth` on Box, Stack, SplitPane and Grid, from that scale. It fills the width up to the
  measure and does not centre itself (the parent's `align` does). `grow` on Box, Stack and SplitPane takes the space
  left. Vertical Stack takes `justify` and `minHeight="viewport"` (the small viewport height), for a page frame with a
  header, a growing middle and a footer. Docs: Stack "A measure" and "A page frame".
- `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.15 (2026-11-28)

- `@senvenli/react` DatePicker: `granularity="hour"` for a date and a time, as on the range picker. The field types the
  date, then hours and minutes. The popover has a time field under the calendar and stays open when a day is picked.
  The value is a zoneless `CalendarDateTime`, and the props are typed per granularity. `minuteStep` and `hourCycle` work
  on both pickers. New DS string `time` ("Time"). Docs: "A date and a time".
- `@senvenli/react` DatePicker: **Fix** the calendar opening on today's month instead of the value's month when a
  `timeZone` was set.
- `@senvenli/react` GridList (`layout="grid"`): tiles take `progress`, `error` and `badge`.
  `dragAndDrop.onFileDrop(files, target)` takes files dragged in from the computer, filtered by `acceptedFileTypes` as
  on DropZone, and `onReorder` is now optional. While a drag is over the grid, the target tile shows an insertion bar.
  Docs: "A photo manager".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.14 (2026-11-28)

- `@senvenli/react` Text: `size="inherit"` for a run that only changes tone, such as a brand accent inside a Heading.
  It sets no type step, so the size, line height, weight and letter spacing come from the parent. **Fix** for an
  accent that dropped to body size inside a display heading. A Text inside a Heading that keeps the default size
  warns once in the console. Docs: "Accent in a heading".
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.13 (2026-11-28)

- `@senvenli/tokens`: three new tokens. `ds-chart-heat` is a heatmap's second-strongest step (chart-1 65% into the
  selected fill, as `color-mix(in oklab)` draws it). `ds-text-on-chart` and `ds-text-on-chart-heat` are figures on
  chart-1 and on that step: the theme's own ink when it reaches AA, else pure black or white. Both pairs join the
  checks (128 → 132, all pass). Regenerate a static theme CSS made with the CLI to use them.
- `@senvenli/react` Heatmap: `scale="percent"` for 0–1 ratios (cohort retention): fixed steps (above 0, 25%, 50%,
  75%), a percent formatter, a "0% … 100%" scale and each cell printing its percent in the step's checked ink.
- `@senvenli/react` charts: `annotations` on AreaChart, LineChart and vertical BarChart: a dashed rule and a dot on
  the time axis; the text shows in that period's tooltip and in a "Notes" column of the table.
- `@senvenli/react` FlowChart (new): a Sankey for journeys, `nodes` and `links` by id. Recharts lays it out; one tab
  stop, arrow keys along and across columns (mirrored in RTL), the focused node lights its flows, and the table lists
  From / To / Value. Links are filled ribbons in their source node's color, nodes are slim pills in their own color,
  and a tall node's label shows the name over the value.
- `@senvenli/react` AreaChart: `referenceLines`, as LineChart and BarChart. **Fix** on all three: a reference value
  above (or below) the data was dropped; the value axis now reaches it, and a line at the top labels below itself.
- `@senvenli/react` CardHeader: `actions` takes one compact control (a SegmentedControl or small Select) besides the
  menu button, and the header wraps it under the title on narrow cards. `Button` marks itself `data-icon-only`.
- `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.12 (2026-11-27)

- `@senvenli/react` StatGroup: `label` shows a visible name over the row ("Business") and names the group;
  `density="compact"` puts up to six tiles in a row on one shared surface divided by lines, with a smaller figure.
- `@senvenli/react` Stat: `help` opens what the figure means from an info button ("About MRR") in a popover;
  `period` says what the value covers beside the label ("MRR · now"). A selectable or link tile with help keeps its
  press on a layer beside the help button. New DS string `about` ("About").
- `@senvenli/react` FunnelChart: `step.group` puts consecutive steps under a named group, with no step conversion
  where a group starts (only counts); `scale="first" | "max"` sets what bar widths are measured against. Strict
  funnels are unchanged.
- `@senvenli/react` Grid: `columns` also takes a count per viewport breakpoint (`{ base: 1, md: 2, xl: 4 }`); the type
  `ResponsiveColumns` is exported. Its generative-UI schema allows both forms.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.11 (2026-11-27)

- `@senvenli/react` DatePicker (range): `presets` (`{ id, label, range(today) }`), quick ranges beside the calendar
  (a row of chips on phones). Picking one sets the dates (the field keeps showing dates), reports
  `onPresetChange(id)` and closes the popover; dates changed by hand report `null`. `presetId` / `defaultPresetId`
  keep the choice; `range` gets today in `timeZone`. New DS string `rangePresets` ("Quick ranges").
- `@senvenli/react` DatePicker (range): `dayCount="elapsed" | "inclusive"`. `elapsed` (default, unchanged) counts the
  days between the dates (14 → 18 is 4 days); `inclusive` counts both ends, as a report period reads (21 → 27 is
  7 days).
- `@senvenli/react` Calendar: **fix**, the band between a range's ends was invisible in dark mode (the selected fill
  matched the popover surface); it is now one step stronger in both modes.
- Docs: a filter bar example on the Toolbar page (Toolbar, Menu, Select, ComboBox and TagGroup composed; value
  `[{ field, op, value }]`).
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.10 (2026-11-27)

- `@senvenli/react` Table: `isLoading`. With no rows, skeleton lines shaped by the columns sit under the real header;
  with rows (a page, sort or filter change), the rows stay usable, dimmed, under a sweeping bar at the top.
  `aria-busy` meanwhile.
- `@senvenli/react` DataTable: the same loading visuals for `query` lists, and `isLoading` for `rows` lists. A refresh
  that fails while rows show keeps them under a danger Banner with Try again, and the pager stays on their page; a
  failed first load still shows the full error state.
- `@senvenli/react` Table and DataTable: `collapseBelow="sm" | "md" | "lg"` turns rows into cards below that viewport
  width: the row header is the title, the other columns label–value lines; selection, row actions, loading, the
  toolbar and paging keep working. `renderCollapsedRow` draws the app's own card content.
- `@senvenli/react` Page and PageSection (new, `@senvenli/react/layout`): `Page width="default" | "narrow" | "full"`
  (1200px, 800px, none) owns a panel page's width, gutters and the 32px between its header and sections;
  `PageSection` takes a `title` (h2, names the region), `description` and `actions`.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.9 (2026-11-27)

- `@senvenli/react` Select: **fix** for 0.3.8's `sizing="options"`, which put every option label in the trigger as
  hidden text (the trigger's text, find-in-page, copy and `getByText` saw all labels). The width is now reserved
  without text nodes; the trigger's text is the selected value alone. Width unchanged.
- `@senvenli/react` StatGroup: `selectionMode="single" | "multiple"` with `selectedKeys`, `defaultSelectedKeys`,
  `onSelectionChange` and `disallowEmptySelection` makes the tiles a selection (the metric a chart shows). Single is a
  named radio group with arrow keys; multiple makes each tile a pressed toggle. `Stat id` is the stable key; `href` is
  ignored in a selectable group. Without `selectionMode` nothing changes.
- `@senvenli/react` BarList: `onRowPress(datum)` makes rows toggle buttons (`datum.id` is the key, `name` the display
  text); `selectedIds` marks pressed rows (a ring and a stronger fill; kept in view beyond `limit`); `secondaryValue`
  shows a preformatted second figure (a share) before the value, named by `secondaryLabel` in the table view. A row is
  a link or a press, not both: `href` is ignored with `onRowPress`.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.8 (2026-11-27)

- `@senvenli/react` Sidebar: `collapsible="icon"` (default, the 56px rail as before), `"offcanvas"` (collapsed, out of
  view and inert, the page taking its width; the app reopens it with the new `SidebarTrigger`) or `"none"` (static,
  always expanded, no toggle, nothing remembered). `Sidebar` takes an `id` for the trigger's `aria-controls`.
- `@senvenli/react` Select: `sizing="options"` (default) makes a field with no set width (a Toolbar filter) as wide
  as its longest option, so it never jumps as the value changes; `sizing="value"` opts out.
- `@senvenli/react` Toolbar: a search field that is a direct child takes the free space first (12rem to 28rem), so its
  placeholder stays whole; filters keep their own width.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.7 (2026-11-27)

- `@senvenli/react` Select: the trigger shows the selected option's `icon` (a flag) before its label, as the option
  row does; decorative, so the value's text and the accessible name are unchanged.
- `@senvenli/react` SplitShow (new, `@senvenli/react/layout`): `<SplitShow when="stacked" | "side-by-side">` shows
  content in one Split layout only, decided by the Split's own width (a compact brand above a form while the brand
  pane is hidden). It adds no box; outside a Split it always shows.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.6 (2026-11-27)

- `@senvenli/react` settings layout, Notion-style:
  - **Changed:** `FormSection separator` is a full-width rule under the title and description, before the fields
    (it was a rule above the section). The legend no longer notches the fieldset border.
  - Horizontal rows keep the control at its own width at the row's end (10rem to 20rem) instead of a wide column.
  - Consecutive sections sit 48px apart, more than a section's heading is from its rows.
  - `Field` joins a horizontal FormGroup or FormSection, so a custom control (a language switcher) lays out as a row.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.5 (2026-11-27)

- `@senvenli/tokens`: **pure-grey neutrals.** The neutral ramp keeps its lightness steps at zero chroma, so surfaces,
  menus, popovers, hovers, borders and shadows read as true grey in light and dark instead of warm brown; contrast is
  unchanged (all 128 pairs pass AA). The brand's subtle fills (selection, `brand-subtle`) keep only a trace of the hue;
  status tints are unchanged. **Changed:** every default theme's neutrals.
- `@senvenli/react` forms: a settings layout. `Form width="wide"` (800px, start-aligned); `FormSection` takes a
  `description`, a `separator` and `layout="split"` (title and description beside the fields); the new `FormGroup`
  with `orientation="horizontal"` lays every field out as a row (label and description first, the control at the end)
  and `separated` puts rules between rows; `Switch` and `Checkbox` take `controlPlacement`.
- `@senvenli/react` Sidebar: `togglePlacement="header"` puts the collapse toggle beside the brand; collapsed, it takes
  the brand's place. `footer` stays the default.
- `@senvenli/react` Input `type="password"`: `autoComplete="off"` for a masked secret that is not a password.
- `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.4 (2026-11-27)

- **Fix: 0.3.1, 0.3.2 and 0.3.3 were published without their build.** Their `dist/` was the 0.3.0 build, so none of
  the changes listed under them reached npm (Fab `color`, Tour, roomier Table rows, the small radius scale, Table
  `description`, comfortable DataTable, SidebarAccount, tooltip keycaps). 0.3.4 ships all of them; install 0.3.4 or
  later, not those three.
- Every package now clears and rebuilds its `dist/` before it is packed or published (`prepack`), and `scripts/verify-published.sh`
  compares the published `dist/` with a fresh build after each release.

## 0.3.3 (2026-11-27)

- `@senvenli/tokens`: **smaller default corners.** The base radius is now `0.375rem` (6px) and the steps are 2 / 4 / 6 /
  8 / 12px: controls 6px; menus, popovers, listboxes, cards, table containers and toasts 8px, with their items at
  4px so the corners are concentric; dialogs, drawers and the command palette 12px. **Changed:** themes without an
  explicit `radius` get the smaller corners; pass `radius: 0.625` for the previous look.
- `@senvenli/react` Table: a column's `description` renders a second, smaller line in the subtle tone under the
  value (an email under a name); both lines truncate. Virtualized rows grow to fit it.
- `@senvenli/react` DataTable: **changed:** density defaults to `comfortable` (rows of at least 48px); pass
  `density="compact"` for the 36px rows.
- `@senvenli/react` SidebarAccount (new, `@senvenli/react/navigation`): the signed-in person in the Sidebar footer, a
  row that opens the account menu; collapsed, a square the size of a nav icon with the avatar centred and the name as
  its tooltip.
- `@senvenli/react` Tooltip: a shortcut's keycaps take the tooltip's colours instead of the page surface.
- `@senvenli/cli`, `@senvenli/mcp`: the documented default radius is `0.375`; no other change.

## 0.3.2 (2026-11-27)

- `@senvenli/react` Tour (new, `@senvenli/react/overlay`): a guided tour of a few steps, each pointing at a part of the
  page (a CSS selector, a ref or a function) with a title, a sentence and Back / Next / Done, plus Skip. By default
  the page is dimmed except the target, which cannot be pressed, and the panel is a modal dialog; `mask={false}` keeps
  the page usable. Done calls `onFinish`, Skip / close / Esc call `onSkip`. Targets that appear late are waited for
  (`targetTimeout`), then centred or skipped (`missingTarget`). Arrow keys move between steps (mirrored right to
  left); the step's heading takes focus and progress ("Step 2 of 5") is announced. New DS strings: `tourNext`,
  `tourBack`, `tourSkip`, `tourFinish`.
- `@senvenli/react` Table: roomier default density. Cells get 12px above and below the value (the 48px row stays the
  minimum), the header row is 40px, and the first and last columns get 24px at the table's edge. Compact and
  virtualized tables keep their fixed rows.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.1 (2026-11-26)

- `@senvenli/react` Fab: `color` sets a fill outside the theme, such as a chat app's own green
  (`color="#25d366"`). The label and icon pick ink or paper, whichever contrasts more with it; hover, press and focus
  work on that fill. A color the engine cannot read is ignored and the brand fill stays.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.3.0 (2026-11-26)

- `@senvenli/react` charts: the data table swaps in place of the plot. An icon toggle at the end of the chart's top
  row (`aria-pressed`) turns the plot into the compact Table at the same height, scrolling inside, so a card never
  changes size; screen readers still get the table while the plot shows. New on every chart (`ChartTableProps`):
  `tableView` (`"swap"` by default, `"hidden"`, `"none"`), `isTableOpen` / `defaultTableOpen` / `onTableOpenChange`.
  **Changed:** the "Show the data as a table" text button below the chart is gone; `BarList` has no data table by
  default (`tableView="none"`; its names and values are text).
- `@senvenli/react` Table: start-aligned cells stay on one line unless the column sets `wrap` or `width`, so on a
  phone the table scrolls sideways instead of breaking values over two lines.
- `@senvenli/react` touch and pointer: chart legend toggles get the 44px coarse-pointer hit area; Tabs,
  SegmentedControl, Pagination and Accordion triggers show the pointer cursor (`not-allowed` when disabled).
- `@senvenli/react` Navbar: the brand never shrinks and links stay on one line at md widths.
- `@senvenli/tokens`, `@senvenli/cli`, `@senvenli/mcp`: no change; released at the same version.

## 0.2.0 (2026-11-25)

- `@senvenli/tokens`: `darkColors`, hand-picked dark-mode colors per role (`{ primary: "#c99a2e" }`). A given color is
  used as-is in dark mode instead of being derived from the light one; it still moves only if its label would fall
  below AA, and `adjusted` reports that. Light mode is unchanged.
- `@senvenli/cli`: `--primary-dark <color>`.
- `@senvenli/mcp`: `primaryDark` on `create_theme` and `validate_theme`.
- `@senvenli/react`: no API change; released at the same version as the others.

## 0.1.0 (2026-11-25)

The first public release, all four packages at the same version.

- `@senvenli/react`: 103 components in 12 families on React Aria Components and Tailwind v4, each with a JSON
  manifest (props with origin, usage, guidance, accessibility, tokens). ESM with explicit file extensions, so it loads
  in Node for SSR as well as in bundlers.
- `@senvenli/tokens`: the theme engine (up to three colors → light and dark tokens, 128 WCAG AA pairs), CSS and native
  hex output, preset codes, and `checkThemeCss` for a hand-edited theme.
- `@senvenli/cli`: `npx @senvenli/cli theme [preset] [--primary …] [--tailwind] [--native] [--out file]`.
- `@senvenli/mcp`: an MCP server (stdio and Streamable HTTP) with 7 read-only tools, 2 prompts and every component and
  doc as a resource.
