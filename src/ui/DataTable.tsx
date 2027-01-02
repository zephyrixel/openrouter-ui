import {
  Fragment,
  useId,
  type ComponentProps,
  type CSSProperties,
  type Key,
  type ReactNode,
} from 'react'
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronDown, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { CheckRow } from './CheckRow.js'
import type { ColumnOption } from './ColumnPicker.js'
import { Dropdown } from './Dropdown.js'
import { Empty } from './Empty.js'
import { Skeleton } from './Loading.js'
import styles from './table.module.css'

export interface TableProps extends ComponentProps<'table'> {
  stickyColumn?: boolean | 'always'
  /** Pin the last column for compact row actions. */
  stickyActions?: boolean
  /** Limit vertical scrolling to the table and keep column headers visible. */
  maxHeight?: CSSProperties['maxHeight']
  density?: 'regular' | 'compact'
  wrapperClassName?: string
}

export function Table({
  stickyColumn,
  stickyActions,
  maxHeight,
  density,
  wrapperClassName,
  className,
  ...props
}: TableProps) {
  return (
    <div
      data-slot="table-scroll"
      style={
        {
          '--oru-table-height': typeof maxHeight === 'number' ? maxHeight + 'px' : maxHeight,
        } as CSSProperties
      }
      className={clsx(styles.frame, maxHeight != null && styles.bounded, wrapperClassName)}
    >
      <table
        data-slot="table"
        data-density={density}
        className={clsx(
          styles.table,
          stickyColumn && styles.sticky,
          stickyColumn === 'always' && styles.fixed,
          stickyActions && styles.pinned,
          className,
        )}
        {...props}
      />
    </div>
  )
}

export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

export interface DataColumn<Row> extends ColumnOption {
  cell: (row: Row, index: number) => ReactNode
  align?: 'start' | 'center' | 'end'
  width?: CSSProperties['width']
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

export interface TableExpansion<Row, K extends Key = Key> {
  keys: readonly K[]
  onChange: (keys: K[]) => void
  rowLabel: (row: Row, expanded: boolean) => string
  render: (row: Row, index: number) => ReactNode
  canExpand?: (row: Row) => boolean
}

export interface DataTableProps<Row, K extends Key = Key> extends Omit<
  TableProps,
  'children' | 'onChange'
> {
  label: string
  rows: readonly Row[]
  rowKey: (row: Row) => K
  selection?: TableSelection<Row, K>
  expansion?: TableExpansion<Row, K>
  columns: readonly DataColumn<Row>[]
  sort?: TableSort
  onSort?: (sort: TableSort) => void
  sortLabel?: string
  ascendingLabel?: string
  descendingLabel?: string
  loading?: boolean
  /** Announce a background update while retaining the current rows and focus. */
  refreshing?: boolean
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

function tableExpansion<Row, K extends Key>({
  keys,
  onChange,
  rowLabel,
  canExpand,
}: TableExpansion<Row, K>) {
  const expanded = new Set(keys)
  return (row: Row, key: K, detailId: string) => {
    if (canExpand && !canExpand(row))
      return { open: false, trigger: <span className={styles.expander} /> }
    const open = expanded.has(key)
    const Icon = open ? ChevronDown : ChevronRight
    return {
      open,
      trigger: (
        <Button
          variant="ghost"
          size="icon"
          className={styles.expander}
          aria-expanded={open}
          aria-controls={open ? detailId : undefined}
          aria-label={rowLabel(row, open)}
          onClick={() => onChange(open ? keys.filter((k) => k !== key) : [...keys, key])}
        >
          <Icon />
        </Button>
      ),
    }
  }
}

export function DataTable<Row, K extends Key = Key>({
  label,
  rows,
  rowKey,
  selection,
  expansion,
  columns,
  sort,
  onSort,
  sortLabel = 'Sort by',
  ascendingLabel = 'Sort ascending',
  descendingLabel = 'Sort descending',
  loading,
  refreshing,
  empty,
  mobile = 'scroll',
  stickyColumn = true,
  wrapperClassName,
  ...props
}: DataTableProps<Row, K>) {
  const id = useId()
  const expand = expansion && tableExpansion(expansion)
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
        aria-busy={loading || refreshing}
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
                  style={{ width: column.width }}
                  data-align={column.align}
                  aria-sort={
                    selected ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {(checks || expansion) && i === 0 ? (
                    <div className={clsx(styles.leading, checks && styles.withCheck)}>
                      {checks?.all()}
                      {expansion && <span className={styles.expander} />}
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
                const detailId = id + '-detail-' + index
                const detail = expand?.(row, key, detailId)
                return (
                  <Fragment key={key}>
                    <tr
                      data-selected={checks?.selected.has(key) || undefined}
                      data-expanded={detail?.open || undefined}
                    >
                      {columns.map((column, i) => {
                        const content = column.cell(row, index)
                        return (
                          <td
                            key={column.key}
                            data-align={column.align}
                            data-label={column.header}
                            data-card-action={i === action || undefined}
                          >
                            {(checks || expansion) && i === 0 ? (
                              <div className={clsx(styles.leading, checks && styles.withCheck)}>
                                {checks?.item(row, key)}
                                {detail?.trigger}
                                {content}
                              </div>
                            ) : (
                              content
                            )}
                          </td>
                        )
                      })}
                    </tr>
                    {detail?.open && expansion && (
                      <tr data-slot="row-detail" className={styles.detail}>
                        <td colSpan={columns.length}>
                          <div id={detailId}>{expansion.render(row, index)}</div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
        </tbody>
      </Table>
      {!loading && rows.length === 0 && (empty ?? <Empty title="No results" />)}
    </div>
  )
}
