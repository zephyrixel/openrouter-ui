import clsx from 'clsx'
import styles from './apps/apps.module.css'
import { FilterToolbar } from '../components/FilterToolbar'
import { SummaryCard } from '../components/SummaryCard'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, TrendingUp } from 'lucide-react'
import { Action, Button, Dropdown, Empty, Modal, SearchField } from '../ui'
import { usePreview } from '../ui/usePreview'
import { match, modelPath, shortName } from '../data/catalog'
import {
  appPath,
  apps,
  categories,
  categoryIds,
  categoryPath,
  formatUsage,
  inCategory,
  periods,
  rankApps,
  type App,
  type Category,
} from '../data/apps'
import { AppIcon, AppItem, AppRanking } from './apps/AppRanking'

const categoryNames = ['All apps', ...Object.values(categories)]

function CategoryCard({ category }: { category: Category }) {
  const name = categories[category]
  const top = rankApps(inCategory(category), 'Today').slice(0, 5)
  return (
    <section className={clsx(layout.panel, layout.pad, layout.stack, layout.g12)}>
      <div className={clsx(layout.spread,styles.heading)}>
        <h2>Top {name}</h2>
        <Link className={layout.link} to={categoryPath(category)} aria-label={'View all ' + name}>
          View all
        </Link>
      </div>
      <ol>
        {top.map(({ app, volume }) => (
          <AppItem key={app.slug} app={app} volume={volume} />
        ))}
      </ol>
    </section>
  )
}

function Directory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(categoryNames[0])
  const [period, setPeriod] = useState(periods[0])
  const hits = apps.filter(
    (app) =>
      match(app.name, query) &&
      (category === categoryNames[0] || app.categories.some((id) => categories[id] === category)),
  )
  return (
    <section id="apps" className={clsx(layout.stack, layout.g16)}>
      <div className={clsx(layout.spread,styles.heading)}>
        <h2>Global Ranking</h2>
        <FilterToolbar search={<SearchField value={query} onChange={setQuery} placeholder="Search apps..." />}>
          <Dropdown label="App category" items={categoryNames} value={category} onChange={setCategory} />
          <Dropdown label="Ranking period" items={periods} value={period} onChange={setPeriod} />
        </FilterToolbar>
      </div>
      {hits.length ? (
        <AppRanking key={[category, period, query].join('/')} items={hits} period={period} />
      ) : (
        <Empty title="No matching apps">
          <Button
            onClick={() => {
              setQuery('')
              setCategory(categoryNames[0])
            }}
          >
            Reset
          </Button>
        </Empty>
      )}
      <p className={layout.demo}>Usage, growth and model suggestions are illustrative.</p>
    </section>
  )
}

function QuickView({ selection: app, dialog }: ReturnType<typeof usePreview<App>>) {
  return (
    <Modal title={app?.name ?? 'App'} {...dialog}>
      {app && (
        <div className={clsx(layout.stack, layout.g16, layout.pad)}>
          <p>{app.description}</p>
          <div className={clsx(layout.spread,styles.heading)}>
            <span>{formatUsage(app.weekly)} tokens</span>
            <span className={pages.positive}>+{app.growth}% this week</span>
          </div>
          <div className={clsx(layout.stack, layout.g4)}>
            <small>Suggested model · local example</small>
            <Link className={clsx(layout.row, layout.link)} to={modelPath(app.model)}>
              {shortName(app.model)} <ArrowUpRight />
            </Link>
          </div>
          <div className={layout.line}>
            <Action as={Link} variant="primary" to={appPath(app)}>
              View app details <ArrowRight />
            </Action>
            <Action as={Link} to={'/chat?models=' + app.model.id}>Try in chat</Action>
          </div>
        </div>
      )}
    </Modal>
  )
}

export default function Apps() {
  const preview = usePreview<App>()
  const popular = rankApps(apps, 'This Week').slice(0, 4)
  const trending = apps.toSorted((a, b) => b.growth - a.growth).slice(0, 8)
  return (
    <div className={clsx(layout.wrap, styles.appsPage)}>
      <h1>App &amp; Agent Rankings</h1>
      <section className={styles.appPopular}>
        <h2>Most Popular</h2>
        <p className={layout.muted}>
          Largest public apps and agents opting into usage tracking on OpenRouter.{' '}
          <Link className={layout.link} to="#apps">
            View more →
          </Link>
        </p>
        <div className={clsx(layout.grid, layout.four, layout.paired)}>
          {popular.map(({ app }) => (
            <SummaryCard
              key={app.slug}
              className={styles.appCard}
              onPreview={() => preview.show(app)}
              title={<strong>{app.name}</strong>}
              trailing={<span className={styles.appBadge}><AppIcon app={app} size={24} /></span>}
              description={app.description}
            >
              <span className={layout.muted}>{formatUsage(app.weekly)} tokens</span>
            </SummaryCard>
          ))}
        </div>
      </section>
      <section className={clsx(layout.stack, layout.g12)}>
        <div className={clsx(layout.spread,styles.heading)}>
          <h2>Trending</h2>
          <span className={layout.muted}>Fastest growing this week</span>
        </div>
        <div className={clsx(styles.appTrends, layout.row, layout.g12)}>
          {trending.map((app) => (
            <Link key={app.slug} to={appPath(app)} className={clsx(layout.panel, layout.stack, layout.g12)}>
              <span className={styles.appBadge}>
                <AppIcon app={app} size={28} />
              </span>
              <div className={clsx(layout.stack, layout.g4)}>
                <strong className={layout.truncate}>{app.name}</strong>
                <div className={clsx(layout.spread,styles.heading)}>
                  <span>{formatUsage(app.weekly)}</span>
                  <span className={clsx(pages.positive, layout.row, layout.g4)}>
                    <TrendingUp />+{app.growth}%
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section aria-label="Top apps by category" className={clsx(layout.grid, styles.appCategories)}>
        {categoryIds.map((id) => (
          <CategoryCard key={id} category={id} />
        ))}
      </section>
      <Directory />
      <QuickView {...preview} />
    </div>
  )
}
