import { useState } from 'react'
import { ChevronDown, KeyRound, Pause, Play, Trash2, X } from 'lucide-react'
import {
  ActionMenu,
  Alert,
  Badge,
  Button,
  Choices,
  ConfirmDialog,
  DataTable,
  DateRangePicker,
  Empty,
  FilterToolbar,
  HelpTip,
  Pagination,
  Progress,
  SearchField,
  SearchSelect,
  StatCard,
  toast,
  type DateRange,
  type TableSort,
} from '../ui'
import { usePreview } from '../ui/usePreview'
import styles from './components.module.css'

const keys = [
  { name: 'Production', usage: 82, days: 0, active: true },
  { name: 'Research', usage: 42, days: 1, active: true },
  { name: 'Playground', usage: 96, days: 4, active: false },
  { name: 'Mobile client', usage: 31, days: 6, active: true },
  { name: 'Testing', usage: 64, days: 10, active: true },
  { name: 'Staging', usage: 12, days: 16, active: false },
  { name: 'Development', usage: 8, days: 32, active: true },
]
type Entry = (typeof keys)[number]
const status = (row: Entry) => (row.active ? 'Active' : 'Paused')
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
function lastUsed(row: Entry, today: Date) {
  const date = new Date(today)
  date.setDate(today.getDate() - row.days)
  return date
}

export function UsageExample() {
  const [today] = useState(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  })
  const [rows, setRows] = useState(keys)
  const [checked, setChecked] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<string[]>([])
  const [range, setRange] = useState<DateRange | null>(null)
  const [sort, setSort] = useState<TableSort>({ key: 'date', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(3)
  const [state, setState] = useState('Ready')
  const { dialog, show, selection } = usePreview<Entry>()
  const matching = rows
    .filter((row) => {
      const date = lastUsed(row, today)
      return (
        row.name.toLowerCase().includes(query.toLowerCase().trim()) &&
        (!filter.length || filter.includes(status(row))) &&
        (!range || (date >= range.from && date <= range.to))
      )
    })
    .sort((a, b) => {
      const delta =
        sort.key === 'date'
          ? b.days - a.days
          : sort.key === 'usage'
            ? a.usage - b.usage
            : a.name.localeCompare(b.name)
      return sort.direction === 'asc' ? delta : -delta
    })
  const pages = Math.ceil(matching.length / size)
  const current = Math.min(page, pages || 1)
  const usage = rows.reduce((total, row) => total + row.usage, 0)

  function resetPage() {
    setChecked([])
    setPage(1)
  }
  function changeStatus(active: boolean) {
    setRows((list) => list.map((row) => (checked.includes(row.name) ? { ...row, active } : row)))
    setChecked([])
    toast.add({ type: 'success', title: active ? 'Selected keys resumed' : 'Selected keys paused' })
  }
  function reset() {
    setQuery('')
    setFilter([])
    setRange(null)
    setState('Ready')
    resetPage()
    if (!rows.length) setRows(keys)
  }
  function remove() {
    if (!selection) return
    setRows((list) => list.filter((row) => row.name !== selection.name))
    setChecked((list) => list.filter((name) => name !== selection.name))
    dialog.onOpenChange(false)
    toast.add({
      title: selection.name + ' revoked',
      type: 'success',
      actionProps: {
        children: 'Undo',
        onClick: () =>
          setRows((list) => (list.some((r) => r.name === selection.name) ? list : [...list, selection])),
      },
    })
  }

  return (
    <div className={styles.usage}>
      <div className={styles.stats}>
        <StatCard
          label="API keys"
          icon={<KeyRound />}
          value={rows.length}
          detail={
            <Badge dot tone="success">
              {rows.filter((r) => r.active).length} active
            </Badge>
          }
        />
        <StatCard
          label="Requests"
          icon={
            <HelpTip label="About requests">
              Requests are summed across all keys, including paused keys.
            </HelpTip>
          }
          value={(usage * 1000).toLocaleString('en-US')}
        >
          <Progress label="Monthly quota" value={usage} max={keys.length * 100} />
        </StatCard>
      </div>
      <div className={styles.state}>
        <h3 aria-live="polite">{checked.length ? checked.length + ' selected' : 'Key usage'}</h3>
        {checked.length ? (
          <div className={styles.bulk}>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear selection"
              onClick={() => setChecked([])}
            >
              <X />
            </Button>
            <ActionMenu
              label="Batch actions"
              trigger={
                <Button>
                  Actions <ChevronDown />
                </Button>
              }
              items={[
                { label: 'Pause selected', icon: Pause, onSelect: () => changeStatus(false) },
                { label: 'Resume selected', icon: Play, onSelect: () => changeStatus(true) },
              ]}
            />
          </div>
        ) : (
          <Choices
            items={['Ready', 'Loading', 'Empty']}
            label="Table state"
            value={state}
            onChange={setState}
          />
        )}
      </div>
      <FilterToolbar
        className={styles.filters}
        search={
          <SearchField
            placeholder="Search keys..."
            value={query}
            onChange={(q) => {
              setQuery(q)
              resetPage()
            }}
          />
        }
      >
        <SearchSelect
          multiple
          label="Key status"
          placeholder="All statuses"
          items={['Active', 'Paused']}
          value={filter}
          onChange={(next) => {
            setFilter(next)
            resetPage()
          }}
        />
        <DateRangePicker
          label="Last used"
          placeholder="All dates"
          max={today}
          presets={[
            { label: 'Today', days: 1 },
            { label: 'Last 7 days', days: 7 },
            { label: 'Last 30 days', days: 30 },
            {
              label: 'This month',
              range: (day) => ({
                from: new Date(day.getFullYear(), day.getMonth(), 1),
                to: day,
              }),
            },
          ]}
          value={range}
          onChange={(next) => {
            setRange(next)
            resetPage()
          }}
        />
      </FilterToolbar>
      <DataTable
        label="API key usage"
        mobile="cards"
        sort={sort}
        onSort={(next) => {
          setSort(next)
          setPage(1)
        }}
        loading={state === 'Loading'}
        rows={state === 'Empty' ? [] : matching.slice((current - 1) * size, current * size)}
        rowKey={(row) => row.name}
        selection={{ keys: checked, onChange: setChecked, rowLabel: (row) => 'Select ' + row.name }}
        columns={[
          { key: 'name', header: 'Key name', sortable: true, cell: (row) => row.name },
          {
            key: 'status',
            header: 'Status',
            cell: (row) => (
              <Badge tone={row.active ? 'success' : 'neutral'} dot>
                {status(row)}
              </Badge>
            ),
          },
          {
            key: 'usage',
            header: 'Quota',
            sortable: true,
            cell: (row) => (
              <div className={styles.quota}>
                <Progress
                  hideLabel
                  label={row.name + ' quota'}
                  value={row.usage}
                  tone={row.usage >= 80 ? 'warning' : 'accent'}
                />
                {row.usage}%
              </div>
            ),
          },
          {
            key: 'date',
            header: 'Last used',
            sortable: true,
            cell: (row) => day.format(lastUsed(row, today)),
          },
          {
            key: 'actions',
            header: 'Actions',
            cardAction: true,
            align: 'end',
            cell: (row) => (
              <ActionMenu
                label={row.name + ' actions'}
                items={[
                  {
                    label: row.active ? 'Pause key' : 'Resume key',
                    icon: row.active ? Pause : Play,
                    onSelect: () => {
                      setRows((list) =>
                        list.map((item) => (item === row ? { ...item, active: !item.active } : item)),
                      )
                    },
                  },
                  {
                    label: 'Revoke key',
                    icon: Trash2,
                    destructive: true,
                    separatorBefore: true,
                    onSelect: () => show(row),
                  },
                ]}
              />
            ),
          },
        ]}
        empty={
          <Empty title="No matching keys">
            <Button onClick={reset}>Reset example</Button>
          </Empty>
        }
      />
      {state === 'Ready' && matching.length > 0 && (
        <Pagination
          className={styles.pages}
          label="Key pages"
          count={pages}
          page={current}
          onChange={setPage}
          pageSize={size}
          pageSizes={[3, 5, 10]}
          onPageSizeChange={(n) => {
            setSize(n)
            setPage(1)
          }}
          showJump
        />
      )}
      <Alert title="Example data">
        These keys are local examples. Changes reset when you leave this page.
      </Alert>
      <ConfirmDialog
        {...dialog}
        destructive
        title="Revoke key?"
        confirmLabel="Revoke"
        onConfirm={remove}
      >
        Requests using <strong>{selection?.name}</strong> will stop working.
      </ConfirmDialog>
    </div>
  )
}
