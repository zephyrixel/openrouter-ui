import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, TrendingUp } from 'lucide-react'
import { Action, Button, Dropdown, Empty, Modal, SearchField } from '../ui/controls'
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
import './apps/apps.css'

const categoryNames = ['All apps', ...Object.values(categories)]

function CategoryCard({ category }: { category: Category }) {
  const name = categories[category]
  const top = rankApps(inCategory(category), 'Today').slice(0, 5)
  return (
    <section className="panel pad stack g12">
      <div className="spread">
        <h2>Top {name}</h2>
        <Link className="link" to={categoryPath(category)} aria-label={'View all ' + name}>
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
    <section id="apps" className="stack g16">
      <div className="spread">
        <h2>Global Ranking</h2>
        <div className="line">
          <SearchField value={query} onChange={setQuery} placeholder="Search apps..." />
          <Dropdown label="App category" items={categoryNames} value={category} onChange={setCategory} />
          <Dropdown label="Ranking period" items={periods} value={period} onChange={setPeriod} />
        </div>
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
      <p className="demo">Usage, growth and model suggestions are illustrative.</p>
    </section>
  )
}

function QuickView({ selection: app, dialog }: ReturnType<typeof usePreview<App>>) {
  return (
    <Modal title={app?.name ?? 'App'} {...dialog}>
      {app && (
        <div className="stack g16 pad">
          <p>{app.description}</p>
          <div className="spread">
            <span>{formatUsage(app.weekly)} tokens</span>
            <span className="positive">+{app.growth}% this week</span>
          </div>
          <div className="stack g4">
            <small>Suggested model · local example</small>
            <Link className="row link" to={modelPath(app.model)}>
              {shortName(app.model)} <ArrowUpRight />
            </Link>
          </div>
          <div className="line">
            <Action variant="primary" to={appPath(app)}>
              View app details <ArrowRight />
            </Action>
            <Action to={'/chat?models=' + app.model.id}>Try in chat</Action>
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
    <div className="wrap apps-page">
      <h1>App &amp; Agent Rankings</h1>
      <section className="app-popular">
        <h2>Most Popular</h2>
        <p className="muted">
          Largest public apps and agents opting into usage tracking on OpenRouter.{' '}
          <Link className="link" to="#apps">
            View more →
          </Link>
        </p>
        <div className="grid four">
          {popular.map(({ app }) => (
            <button
              key={app.slug}
              className="app-card panel panel-link pad stack g4"
              onClick={() => preview.show(app)}
              aria-haspopup="dialog"
            >
              <span className="app-badge">
                <AppIcon app={app} size={24} />
              </span>
              <strong>{app.name}</strong>
              <p className="description muted">{app.description}</p>
              <span>{formatUsage(app.weekly)} tokens</span>
            </button>
          ))}
        </div>
      </section>
      <section className="stack g12">
        <div className="spread">
          <h2>Trending</h2>
          <span className="muted">Fastest growing this week</span>
        </div>
        <div className="app-trends row g12">
          {trending.map((app) => (
            <Link key={app.slug} to={appPath(app)} className="panel stack g12">
              <span className="app-badge">
                <AppIcon app={app} size={28} />
              </span>
              <div className="stack g4">
                <strong className="truncate">{app.name}</strong>
                <div className="spread">
                  <span>{formatUsage(app.weekly)}</span>
                  <span className="positive row g4">
                    <TrendingUp />+{app.growth}%
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section aria-label="Top apps by category" className="grid app-categories">
        {categoryIds.map((id) => (
          <CategoryCard key={id} category={id} />
        ))}
      </section>
      <Directory />
      <QuickView {...preview} />
    </div>
  )
}
