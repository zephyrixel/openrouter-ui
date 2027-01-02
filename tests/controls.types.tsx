// Compiled by `bun run check`. Verify inference at the JSX call site as well as the public prop types.
import {
  Action,
  Choices,
  ColumnPicker,
  DataTable,
  DateRangePicker,
  SearchSelect,
  Dropdown,
  type DropdownProps,
  type DataColumn,
  type DateRangePreset,
  type Option,
} from '../src/ui'

const options = [
  { value: 0, label: 'None' },
  { value: 1, label: 'One' },
] as const
const numeric: DropdownProps<number> = {
  label: 'Count',
  value: 0,
  items: options,
  onChange: (value) => value.toFixed(),
}

export const valid = (
  <>
    <Dropdown {...numeric} />
    <Dropdown
      label="Order"
      items={[{ label: 'Name' }, 'Date']}
      value="Name"
      onChange={(n) => n.toLowerCase()}
    />
    <Choices label="Count" items={options} value={0} onChange={(n) => n.toFixed()} />
    <Action as="button" type="submit" disabled />
  </>
)

// @ts-expect-error A numeric option needs a value, since the label is a string.
export const missingValue: Option<number> = { label: 'One' }
const numericOption = { value: 1, label: 'One' }
// @ts-expect-error A label cannot hide an explicitly incompatible value.
export const wrongValue: Option<string> = numericOption
export const wrongHandler = (
  // @ts-expect-error Numeric choices cannot call a string-only handler.
  <Choices label="Count" items={[0, 1]} value={0} onChange={(n) => n.toUpperCase()} />
)
// @ts-expect-error The default Action element is an anchor.
export const wrongAction = <Action disabled href="#details" />

const teamColumns: DataColumn<(typeof options)[number]>[] = [
  { key: 'name', header: 'Name', locked: true, cell: (row) => row.label.toUpperCase() },
]
// @ts-expect-error A preset must choose either a relative duration or an explicit range.
export const ambiguousPreset: DateRangePreset = {
  label: 'Today',
  days: 1,
  range: { from: new Date(), to: new Date() },
}

export const adminControls = (
  <>
    <SearchSelect label="Team" items={options} value={null} onChange={(n) => n.toFixed()} />
    <SearchSelect
      multiple
      label="Teams"
      items={options}
      value={[0]}
      onCreate={(query) => query.trim()}
      onChange={(ids) => ids.map((n) => n.toFixed())}
    />
    <DateRangePicker
      label="Dates"
      value={null}
      onChange={(range) => range?.from.getTime()}
      presets={[{ label: 'Today', range: (today) => ({ from: today, to: today }) }]}
    />
    <ColumnPicker
      columns={teamColumns}
      hiddenKeys={[]}
      onChange={(ids) => ids.map((id) => id.toUpperCase())}
    />
    <DataTable
      label="Teams"
      rows={options}
      rowKey={(row) => row.value}
      selection={{
        keys: [],
        onChange: (ids) => ids.map((id) => id.toFixed()),
        rowLabel: (row) => row.label,
      }}
      expansion={{
        keys: [],
        onChange: (ids) => ids.map((id) => id.toFixed()),
        rowLabel: (row, open) => (open ? 'Close ' : 'Open ') + row.label,
        render: (row) => row.value.toFixed(),
      }}
      columns={teamColumns}
    />
  </>
)
