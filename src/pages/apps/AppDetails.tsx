import clsx from 'clsx'
import styles from './apps.module.css'
import layout from '../../styles/layout.module.css'
import pages from '../../styles/pages.module.css'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowUpRight, GitCompareArrows, MessageSquare } from 'lucide-react'
import { Action, Choices, Dropdown } from '../../ui'
import { NotFound } from '../../components/PageParts'
import { ModelName, PinButton } from '../../components/Brand'
import { SeriesChart } from '../../components/TrendChart'
import { compareLink, modelPath, sample } from '../../data/catalog'
import { frontier, valueModels, visualModels } from '../../data/examples'
import {
  apps,
  categories,
  categoryIds,
  categoryPath,
  formatUsage,
  inCategory,
  periods,
  rankApps,
  type App,
} from '../../data/apps'
import { AppIcon, AppRanking } from './AppRanking'

const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const intervals = ['Daily', 'Weekly']

function UsageChart({ items, interval = 'Daily' }: { items: App[]; interval?: string }) {
  const step = interval === 'Daily' ? 1 : 7
  const data = Array.from({ length: 28 / step }, (_, i) => {
    const end = (i + 1) * step
    const point: Record<string, string | number> = { date: date.format(Date.UTC(2026, 11, 3 + end)) }
    items.forEach((app, index) => {
      const total = app.daily.slice(end - step, end).reduce((sum, value) => sum + value)
      point['y' + index] = Number(total.toPrecision(3))
    })
    return point
  })
  const names = items.map((app) => app.name)
  return (
    <div className={clsx(pages.trend, layout.stack, layout.g12)}>
      <SeriesChart
        data={data}
        series={names}
        unit="B"
        height={320}
        label={interval + ' usage in billions for ' + names.join(', ')}
      />
    </div>
  )
}

function CategoryBoard({ items }: { items: App[] }) {
  const [period, setPeriod] = useState(periods[0])
  const leaders = rankApps(items, period)
    .slice(0, 4)
    .map((item) => item.app)
  return (
    <>
      <UsageChart key={period} items={leaders} />
      <div className={clsx(layout.spread, styles.heading)}>
        <span className={layout.demo}>Daily usage in billions · local example</span>
        <Dropdown label="Ranking period" value={period} onChange={setPeriod} items={periods} />
      </div>
      <AppRanking items={items} period={period} />
    </>
  )
}

export function AppCategory() {
  const params = useParams()
  const category = categoryIds.find((id) => id === params.category)
  if (!category) return <NotFound item="App category" />
  return (
    <div className={clsx(layout.wrap, layout.stack, layout.g24, styles.appDetail)}>
      <h1>{categories[category]} Rankings</h1>
      <nav className={layout.row} aria-label="Breadcrumb">
        <Link to="/apps" className={layout.link}>
          Apps
        </Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{categories[category]}</span>
      </nav>
      <CategoryBoard key={category} items={inCategory(category)} />
      <nav aria-label="More app categories" className={layout.line}>
        {categoryIds
          .filter((id) => id !== category)
          .map((id) => (
            <Link key={id} className={clsx(layout.pill,styles.category)} to={categoryPath(id)}>
              {categories[id]}
            </Link>
          ))}
      </nav>
    </div>
  )
}

function AppUsage({ app }: { app: App }) {
  const [interval, setUsageInterval] = useState(intervals[0])
  return (
    <section className={layout.panel}>
      <div className={clsx(layout.spread,styles.heading, styles.appSectionHeading)}>
        <h2>{app.name} OpenRouter Usage</h2>
        <Choices label="Usage interval" items={intervals} value={interval} onChange={setUsageInterval} />
      </div>
      <div className={clsx(layout.pad,styles.sectionBody)}>
        <UsageChart items={[app]} interval={interval} />
      </div>
    </section>
  )
}

function AppModels({ app }: { app: App }) {
  const models = [...new Set([app.model, ...valueModels, ...frontier, ...visualModels])]
  const weights = models.map((m, index) => (100 + sample(app.slug + m.id)) / (index + 1))
  const total = weights.reduce((sum, weight) => sum + weight)
  const ranked = models
    .map((model, i) => ({ model, percent: (100 * weights[i]) / total }))
    .sort((a, b) => b.percent - a.percent)
  const top = ranked.slice(0, 3).map((row) => row.model)
  return (
    <section className={layout.panel}>
      <div className={clsx(layout.spread,styles.heading, styles.appSectionHeading)}>
        <h2>Top models used by {app.name} this month</h2>
      </div>
      <ol className={styles.appModels}>
        {ranked.map(({ model, percent }, index) => (
          <li className={clsx(layout.row, layout.g12)} key={model.id}>
            <span className={clsx(layout.muted, styles.rankNumber)}>{index + 1}.</span>
            <Link className={layout.grow} to={modelPath(model)}>
              <ModelName model={model} />
            </Link>
            <meter min={0} max={100} value={percent} aria-label={model.name + ' usage share'} />
            <span className={styles.appVolume}>{percent.toFixed(1)}%</span>
            <PinButton model={model} />
          </li>
        ))}
      </ol>
      <div className={clsx(layout.pad, layout.line,styles.sectionBody)}>
        <Action as={Link} to={compareLink(top)}>
          <GitCompareArrows />
          Compare top models
        </Action>
        <Link className={clsx(layout.link, layout.row)} to="/apps">
          All apps <ArrowUpRight />
        </Link>
      </div>
    </section>
  )
}

export default function AppDetails() {
  const { slug } = useParams()
  const app = apps.find((item) => item.slug === slug)
  if (!app) return <NotFound item="App" />

  const ranking = rankApps(apps, 'Today')
  const rank = ranking.findIndex((row) => row.app === app)
  const weekly = formatUsage(app.weekly)
  const metrics = [
    ['Daily tokens', formatUsage(ranking[rank].volume)],
    ['Daily global rank', '#' + (rank + 1)],
    ['Weekly tokens', weekly],
    ['Weekly growth', '+' + app.growth + '%'],
  ]
  return (
    <div className={clsx(layout.wrap, layout.stack, layout.g24, styles.appDetail)}>
      <div className={clsx(layout.stack, styles.appSummary)}>
        <div className={clsx(layout.spread, styles.heading)}>
          <div className={layout.row}>
            <AppIcon app={app} size={38} />
            <h1>{app.name}</h1>
          </div>
          <div className={layout.line}>
            <Action as={Link} variant="primary" to={'/chat?models=' + app.model.id}>
              <MessageSquare />
              Try in chat
            </Action>
            <Action as={Link} to="/apps">All apps</Action>
          </div>
        </div>
        <p>{app.description}</p>
        <dl className={clsx(layout.grid, layout.four)}>
          {metrics.map(([label, value]) => (
            <div className={clsx(layout.stack, layout.g4)} key={label}>
              <dt className={layout.muted}>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={layout.line}>
        {app.categories.map((category) => {
          const index = ranking
            .filter((row) => row.app.categories.includes(category))
            .findIndex((row) => row.app === app)
          return (
            <Link className={clsx(layout.pill,styles.category)} key={category} to={categoryPath(category)}>
              #{index + 1} in {categories[category]}
            </Link>
          )
        })}
        <span className={layout.demo}>Illustrative app data</span>
      </div>
      <AppUsage app={app} />
      <AppModels app={app} />
    </div>
  )
}
