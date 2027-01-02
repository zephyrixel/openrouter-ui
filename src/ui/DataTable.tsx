import type { ComponentProps, Key, ReactNode } from 'react'
import { ArrowDown, ArrowDownUp, ArrowUp } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { CheckRow } from './CheckRow.js'
import { Dropdown } from './Dropdown.js'
import { Empty } from './Empty.js'
import { Skeleton } from './Loading.js'
import styles from './table.module.css'

export interface TableProps extends ComponentProps<'table'> {
  stickyColumn?: boolean | 'always'
  wrapperClassName?: string
}

export function Table({ stickyColumn, wrapperClassName, className, ...props }: TableProps) {
  return (
    <div
      data-slot="table-scroll"
      className={clsx(
        styles.frame,
        stickyColumn && styles.sticky,
        stickyColumn === 'always' && styles.fixed,
        wrapperClassName,
      )}
    >
      <table data-slot="table" className={clsx(styles.table, className)} {...props} />
    </div>
  )
}

export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

export interface DataColumn<Row> {
  key: string
  header: string
  cell: (row: Row, index: number) => ReactNode
  align?: 'start' | 'center' | 'end'
  /** Place one compact action alongside the record title in card view. */
  cardAction?: boolean
  sortable?: boolean
  defaultDirection?: TableSort['direction']
}

export interface TableSelection<Row, K extends Key = Key> {
  keys: readonly K[]
  onChange: (keys: K[]) => void
  rowLabel: (row: Row) => string
  selectAllLabel?: string
  isDisabled?: (row: Row) => boolean
}

export interface DataTableProps<Row, K extends Key = Key> extends Omit<
  TableProps,
  'children' | 'onChange'
> {
  label: string
  rows: readonly Row[]
  rowKey: (row: Row) => K
  selection?: TableSelection<Row, K>
  columns: readonly DataColumn<Row>[]
  sort?: TableSort
  onSort?: (sort: TableSort) => void
  sortLabel?: string
  ascendingLabel?: string
  descendingLabel?: string
  loading?: boolean
  empty?: ReactNode
  mobile?: 'scroll' | 'cards'
}

// Select-all affects only enabled records in this slice, preserving other pages.
function tableSelection<Row, K extends Key>(
  rows: readonly Row[],
  rowKey: (row: Row) => K,
  { keys, onChange, rowLabel, selectAllLabel = 'Select page', isDisabled }: TableSelection<Row, K>,
) {
  const selected = new Set(keys)
  const enabled = new Set(rows.filter((row) => !isDisabled?.(row)).map(rowKey))
  const count = [...enabled].filter((key) => selected.has(key)).length

  function update(targets: Iterable<K>, checked: boolean) {
    const next = new Set(selected)
    for (const key of targets) {
      if (checked) next.add(key)
      else next.delete(key)
    }
    onChange([...next])
  }

  return {
    selected,
    all: (mobile = false) => (
      <CheckRow
        hideLabel={!mobile}
        label={selectAllLabel}
        checked={count > 0 && count === enabled.size}
        disabled={!enabled.size}
        indeterminate={count > 0 && count < enabled.size}
        onChange={(checked) => update(enabled, checked)}
      />
    ),
    item: (row: Row, key: K) => (
      <CheckRow
        hideLabel
        label={rowLabel(row)}
        checked={selected.has(key)}
        disabled={!enabled.has(key)}
        onChange={(checked) => update([key], checked)}
      />
    ),
  }
}

export function DataTable<Row, K extends Key = Key>({
  label,
  rows,
  rowKey,
  selection,
  columns,
  sort,
  onSort,
  sortLabel = 'Sort by',
  ascendingLabel = 'Sort ascending',
  descendingLabel = 'Sort descending',
  loading,
  empty,
  mobile = 'scroll',
  stickyColumn = true,
  wrapperClassName,
  ...props
}: DataTableProps<Row, K>) {
  const checks = selection && tableSelection(loading ? [] : rows, rowKey, selection)
  const sortable = columns.filter((c) => c.sortable && onSort)
  const active = sortable.find((c) => c.key === sort?.key)
  const Direction = sort?.direction === 'desc' ? ArrowDown : ArrowUp
  function change(column: DataColumn<Row>) {
    const direction =
      sort?.key === column.key
        ? sort.direction === 'asc'
          ? 'desc'
          : 'asc'
        : (column.defaultDirection ?? 'asc')
    onSort?.({ key: column.key, direction })
  }
  const cards = mobile === 'cards'
  const action = cards ? columns.findIndex((column, index) => index > 0 && column.cardAction) : -1
  return (
    <div className={clsx(styles.data, cards && styles.cards)} data-slot="data-table">
      {cards && (checks || sortable.length > 0) && (
        <div className={styles.mobileSort}>
          {checks?.all(true)}
          {sortable.length > 0 && (
            <Dropdown
              label={sortLabel}
              value={active?.key ?? ''}
              items={[
                ...(!active ? [{ label: sortLabel, value: '', disabled: true }] : []),
                ...sortable.map((c) => ({ label: c.header, value: c.key })),
              ]}
              onChange={(key) => {
                const column = sortable.find((c) => c.key === key)
                if (column) change(column)
              }}
            />
          )}
          {active && (
            <Button
              aria-label={sort?.direction === 'asc' ? descendingLabel : ascendingLabel}
              size="icon"
              onClick={() => change(active)}
            >
              <Direction />
            </Button>
          )}
        </div>
      )}
      <Table
        aria-label={label}
        aria-busy={loading}
        stickyColumn={stickyColumn}
        wrapperClassName={wrapperClassName}
        {...props}
      >
        <thead>
          <tr>
            {columns.map((column, i) => {
              const selected = column === active
              const Icon = selected ? Direction : ArrowDownUp
              const header =
                column.sortable && onSort ? (
                  <button type="button" className={styles.sort} onClick={() => change(column)}>
                    {column.header}
                    <Icon />
                  </button>
                ) : (
                  column.header
                )
              return (
                <th
                  key={column.key}
                  scope="col"
                  data-align={column.align}
                  aria-sort={
                    selected ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {checks && i === 0 ? (
                    <div className={styles.withCheck}>
                      {checks.all()}
                      {header}
                    </div>
                  ) : (
                    header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 3 }, (_, i) => (
                <tr key={i}>
                  {columns.map((column) => (
                    <td key={column.key} data-label={column.header}>
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row, index) => {
                const key = rowKey(row)
                return (
                  <tr key={key} data-selected={checks?.selected.has(key) || undefined}>
                    {columns.map((column, i) => {
                      const content = column.cell(row, index)
                      return (
                        <td
                          key={column.key}
                          data-align={column.align}
                          data-label={column.header}
                          data-card-action={i === action || undefined}
                        >
                          {checks && i === 0 ? (
                            <div className={styles.withCheck}>
                              {checks.item(row, key)}
                              {content}
                            </div>
                          ) : (
                            content
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
        </tbody>
      </Table>
      {!loading && rows.length === 0 && (empty ?? <Empty title="No results" />)}
    </div>
  )
}
