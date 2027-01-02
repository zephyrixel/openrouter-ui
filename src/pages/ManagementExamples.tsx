import { useEffect, useState } from 'react'
import { useMediaQuery } from '@base-ui/react/unstable-use-media-query'
import { Activity, Bell, Boxes, Clock3, Download, Gauge, Layers, Network, Settings2 } from 'lucide-react'
import {
  AppShell,
  AutoRefreshButton,
  Badge,
  Button,
  CapacityMeter,
  Choices,
  ColumnPicker,
  DataTable,
  DistributionChart,
  Empty,
  ExportProgressDialog,
  Field,
  FilterToolbar,
  NavigationProgress,
  NotificationCenter,
  Pagination,
  SearchField,
  SearchSelect,
  SidebarNav,
  StatCard,
  TablePageLayout,
  Toggle,
  type DataColumn,
  type NotificationItem,
} from '../ui'
import styles from './management.module.css'

function ExportExample() {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const total = 1200
  const running = progress != null && progress < total
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(
      () => setProgress((n) => (n == null ? null : Math.min(n + 100, total))),
      500,
    )
    return () => window.clearInterval(timer)
  }, [running])
  return (
    <>
      <Button
        onClick={() => {
          if (!running) setProgress(0)
          setOpen(true)
        }}
      >
        <Download />
        {running ? 'View progress' : 'Preview export'}
      </Button>
      <ExportProgressDialog
        open={open}
        onOpenChange={setOpen}
        current={progress ?? 0}
        total={total}
        detail={
          running
            ? 'Preparing a sample report. You can close this dialog and reopen it while the preview runs.'
            : 'Sample report complete.'
        }
        estimatedTime={Math.ceil((total - (progress ?? 0)) / 200) + ' seconds left'}
        onCancel={() => {
          setOpen(false)
          setProgress(null)
        }}
      />
    </>
  )
}

export function MonitoringExample() {
  const [interval, setIntervalSeconds] = useState<number | null>(null)
  const [updates, setUpdates] = useState(0)
  const [loading, setLoading] = useState(false)
  const [chart, setChart] = useState('Donut')
  const volume = 1830 + updates * 12
  return (
    <div className={styles.monitor}>
      <div className={styles.tools}>
        <AutoRefreshButton
          intervalSeconds={interval}
          onIntervalChange={setIntervalSeconds}
          intervals={[5, 15, 30, 60]}
          onRefresh={async () => {
            setLoading(true)
            await new Promise((resolve) => window.setTimeout(resolve, 600))
            setLoading(false)
            setUpdates((n) => n + 1)
          }}
        />
        <ExportExample />
      </div>
      <div className={styles.line}>
        <NavigationProgress label="Refreshing metrics" placement="inline" active={loading} />
      </div>
      <div className={styles.metrics}>
        <StatCard
          label="Requests"
          value={volume.toLocaleString('en-US')}
          icon={<Activity />}
          trend={{ direction: 'up', label: '12.4%' }}
          detail="Last 24 hours"
        />
        <StatCard
          label="Median latency"
          value="248 ms"
          icon={<Clock3 />}
          trend={{ direction: 'down', label: '8.2%', tone: 'success' }}
          detail="Compared to yesterday"
        />
        <StatCard
          label="Availability"
          value="99.98%"
          icon={<Gauge />}
          trend={{ direction: 'flat', label: 'Stable' }}
          detail="Across all regions"
        />
      </div>
      <div className={styles.charts}>
        <div>
          <div className={styles.chartTitle}>
            <h3>Requests by region</h3>
            <Choices label="Chart type" items={['Donut', 'Bar']} value={chart} onChange={setChart} />
          </div>
          <DistributionChart
            label="Requests by region"
            variant={chart === 'Donut' ? 'donut' : 'bar'}
            formatValue={(n) => n.toLocaleString('en-US')}
            items={[
              { label: 'Americas', value: volume - 910 },
              { label: 'Europe', value: 520 },
              { label: 'Asia Pacific', value: 390 },
            ]}
          />
        </div>
        <div>
          <div className={styles.chartTitle}>
            <h3>Capacity</h3>
            <Badge tone="warning" dot>
              Near limit
            </Badge>
          </div>
          <CapacityMeter
            label="Resource usage"
            items={[
              { label: 'Concurrent tasks', value: 17, max: 20 },
              { label: 'Requests per minute', value: 312, max: 600 },
              { label: 'Queued jobs', value: 9, max: 9 },
            ]}
          />
        </div>
      </div>
    </div>
  )
}

const regions = [
  { city: 'Amsterdam', region: 'Europe', latency: 135, tasks: 13 },
  { city: 'Chicago', region: 'Americas', latency: 248, tasks: 16 },
  { city: 'Dublin', region: 'Europe', latency: 216, tasks: 10 },
  { city: 'Frankfurt', region: 'Europe', latency: 185, tasks: 6 },
  { city: 'Osaka', region: 'Asia Pacific', latency: 285, tasks: 8 },
  { city: 'Sydney', region: 'Asia Pacific', latency: 316, tasks: 20 },
  { city: 'Toronto', region: 'Americas', latency: 206, tasks: 11 },
]
type Location = (typeof regions)[number]

export function TableToolsExample() {
  const [hidden, setHidden] = useState<string[]>([])
  const [expanded, setExpanded] = useState<string[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [paused, setPaused] = useState(['Osaka'])
  const [query, setQuery] = useState('')
  const [compact, setCompact] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = useMediaQuery('(max-width: 632px)', {}) ? 3 : regions.length
  const rows = regions.filter((row) =>
    (row.city + ' ' + row.region).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const count = Math.ceil(rows.length / pageSize)
  const current = Math.min(page, Math.max(1, count))
  function search(query: string) {
    setQuery(query)
    setPage(1)
  }
  function toggle(city: string) {
    setPaused((old) => (old.includes(city) ? old.filter((name) => name !== city) : [...old, city]))
  }
  const columns: DataColumn<Location>[] = [
    { key: 'city', header: 'Location', cell: (row) => row.city, locked: true },
    { key: 'region', header: 'Region', cell: (row) => row.region },
    {
      key: 'state',
      header: 'State',
      cell: (row) =>
        paused.includes(row.city) ? (
          <Badge dot>Offline</Badge>
        ) : (
          <Badge dot tone="success">
            Online
          </Badge>
        ),
    },
    {
      key: 'time',
      header: 'Latency',
      align: 'end',
      cell: (row) => (paused.includes(row.city) ? '—' : row.latency + ' ms'),
    },
    {
      key: 'load',
      header: 'Concurrency',
      align: 'end',
      cell: (row) => (paused.includes(row.city) ? 0 : row.tasks) + ' / 20',
    },
    {
      key: 'enabled',
      header: 'Enabled',
      align: 'end',
      cardAction: true,
      locked: true,
      cell: (row) => (
        <Toggle
          label={'Enable ' + row.city}
          hideLabel
          checked={!paused.includes(row.city)}
          onChange={() => toggle(row.city)}
        />
      ),
    },
  ]
  return (
    <TablePageLayout
      title="Locations"
      description="Expand a location to inspect its capacity."
      footer={<Pagination label="Location pages" page={current} count={count} onChange={setPage} />}
      actions={<ColumnPicker columns={columns} hiddenKeys={hidden} onChange={setHidden} />}
      toolbar={
        <FilterToolbar
          search={
            <SearchField
              value={query}
              onChange={search}
              placeholder="Find a location…"
              aria-label="Find a location"
            />
          }
        >
          <Toggle label="Compact rows" checked={compact} onChange={setCompact} />
        </FilterToolbar>
      }
      selection={
        selected.length > 0 && (
          <>
            <span>{selected.length} selected</span>
            <div className={styles.tools}>
              <Button
                onClick={() => {
                  setPaused((old) => old.filter((name) => !selected.includes(name)))
                  setSelected([])
                }}
              >
                Enable
              </Button>
              <Button
                onClick={() => {
                  setPaused((old) => [...new Set([...old, ...selected])])
                  setSelected([])
                }}
              >
                Disable
              </Button>
              <Button variant="ghost" onClick={() => setSelected([])}>
                Deselect
              </Button>
            </div>
          </>
        )
      }
    >
      <DataTable
        label="Locations"
        mobile="cards"
        stickyActions
        maxHeight={290}
        density={compact ? 'compact' : 'regular'}
        columns={columns.filter((column) => !hidden.includes(column.key))}
        rows={rows.slice((current - 1) * pageSize, current * pageSize)}
        rowKey={(row) => row.city}
        selection={{
          keys: selected,
          onChange: setSelected,
          rowLabel: (row) => 'Choose ' + row.city,
          selectAllLabel: 'Choose locations',
        }}
        expansion={{
          keys: expanded,
          onChange: setExpanded,
          rowLabel: (row, open) => (open ? 'Collapse ' : 'Expand ') + row.city,
          render: (row) => (
            <CapacityMeter
              compact
              label={row.city + ' capacity'}
              items={[
                { label: 'Concurrent tasks', value: paused.includes(row.city) ? 0 : row.tasks, max: 20 },
                {
                  label: 'Pending requests',
                  value: paused.includes(row.city) ? 0 : row.tasks * 4,
                  max: 100,
                },
              ]}
            />
          ),
        }}
        empty={
          <Empty title="No matching locations">
            <Button onClick={() => search('')}>Clear filter</Button>
          </Empty>
        }
      />
    </TablePageLayout>
  )
}

const announcements: NotificationItem[] = [
  {
    id: 1,
    title: 'Capacity increased',
    detail: 'Your shared pool now accepts 20 concurrent tasks.',
    time: '5 minutes ago',
    icon: <Gauge />,
  },
  {
    id: 2,
    title: 'Maintenance complete',
    detail: 'All regions are back online.',
    time: 'Yesterday',
    icon: <Network />,
  },
]

export function NavigationExample() {
  const [page, setPage] = useState('Pools')
  const [items, setItems] = useState(announcements)
  const [pools, setPools] = useState(['Shared', 'Dedicated'])
  const [pool, setPool] = useState('Shared')
  const [enabled, setEnabled] = useState(true)
  const count = items.filter((item) => !item.read).length
  return (
    <AppShell
      className={styles.shell}
      header={<strong>{page}</strong>}
      navigationLabel="Workspace navigation"
      collapseAt={680}
      sidebar={(close) => (
        <SidebarNav
          label="Workspace"
          value={page}
          onChange={(next) => {
            setPage(next)
            close()
          }}
          groups={[
            {
              label: 'Workspace',
              items: [
                { value: 'Pools', label: 'Pools', icon: Boxes },
                {
                  value: 'Activity',
                  label: 'Activity',
                  icon: Bell,
                  badge: count > 0 && <Badge tone="accent">{count}</Badge>,
                },
                { value: 'Preferences', label: 'Preferences', icon: Settings2 },
              ],
            },
          ]}
        />
      )}
      actions={
        <NotificationCenter
          items={items}
          onSelect={(item) => {
            setItems(items.map((x) => (x.id === item.id ? { ...x, read: true } : x)))
            setPage('Activity')
          }}
          onMarkAllRead={() => setItems(items.map((x) => ({ ...x, read: true })))}
        />
      }
    >
      <div className={styles.body}>
        {page === 'Pools' && (
          <Field label="Resource pool" hint="Search existing pools or enter a new name to create one.">
            {(control) => (
              <SearchSelect
                {...control}
                label="Resource pool"
                value={pool}
                items={pools.map((label) => ({ label, icon: Layers }))}
                onChange={setPool}
                onCreate={(name) => {
                  setPools([...pools, name])
                  setPool(name)
                }}
              />
            )}
          </Field>
        )}
        {page === 'Preferences' && (
          <Toggle label="Weekly summary" checked={enabled} onChange={setEnabled} />
        )}
        {page === 'Activity' &&
          items.map((item) => (
            <div key={item.id}>
              <strong>{item.title}</strong>
              <div>{item.detail}</div>
            </div>
          ))}
      </div>
    </AppShell>
  )
}
