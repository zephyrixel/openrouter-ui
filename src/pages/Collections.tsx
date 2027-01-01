import clsx from 'clsx'
import styles from './collections.module.css'
import layout from '../styles/layout.module.css'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowRight, GitCompareArrows } from 'lucide-react'
import { Action, Dropdown } from '../ui'
import { DisplayMode } from '../components/CatalogLayout'
import { option } from '../components/catalogState'
import { NotFound } from '../components/PageParts'
import { ModelCard, ModelTable } from '../components/Models'
import { ModelQuestions } from '../components/ModelQuestions'
import { compareLink, lengthLabel, modelPath, shortName } from '../data/catalog'
import { collectionPath, collections } from '../data/collections'
import { sorters } from '../data/modelOrder'

type Collection = (typeof collections)[number]

function CollectionModels({ group }: { group: Collection }) {
  const [params, setParams] = useSearchParams()
  const view = option(params, 'view', ['List', 'Table'], group.slug === 'free-models' ? 'Table' : 'List')
  const order = option(params, 'sort', Object.keys(sorters))
  const items = group.items.toSorted(sorters[order])
  function update(field: string, value: string) {
    const next = new URLSearchParams(params)
    next.set(field, value)
    setParams(next, { replace: true })
  }

  return (
    <section className={clsx(layout.stack, styles.collectionModels)} aria-label="Collection models">
      <div className={clsx(layout.spread,styles.collectionHeader)}>
        <h2>{group.name} on OpenRouter</h2>
        <div className={layout.line}>
          <Dropdown
            label="Sort models"
            value={order}
            items={Object.keys(sorters)}
            onChange={(value) => update('sort', value)}
          />
          <DisplayMode value={view} onChange={(value) => update('view', value)} />
        </div>
      </div>
      {view === 'Table' ? (
        <ModelTable items={items} onSort={(value) => update('sort', value)} />
      ) : (
        <div className={styles.collectionList}>
          {items.map((model) => (
            <ModelCard key={model.id} model={model} summary />
          ))}
        </div>
      )}
    </section>
  )
}

function CollectionDetail({ group }: { group: Collection }) {
  const leaders = group.items.slice(0, 3)
  const longest = group.items.reduce((a, b) => (a.context >= b.context ? a : b))
  return (
    <div className={clsx(layout.wrap, styles.collectionDetail, layout.stack)}>
      <div className={clsx(layout.stack, layout.g16)}>
        <nav aria-label="Breadcrumb" className={clsx(layout.row, layout.muted)}>
          <Link to="/collections" className={layout.link}>
            Collections
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{group.name}</span>
        </nav>
        <div className={layout.stack}>
          <h1>{group.title}</h1>
          <p className={layout.muted}>Model rankings updated January 2027 · illustrative weekly usage</p>
          <p>{group.description}</p>
        </div>
      </div>
      <div className={clsx(styles.collectionGuide, layout.stack)}>
        <p>{group.guide}</p>
        <p>
          This selection includes {group.items.length} models. The most popular are{' '}
          {leaders.map((m, i) => (
            <span key={m.id}>
              {i === 2 ? ' and ' : i ? ', ' : ''}
              <Link className={layout.link} to={modelPath(m)}>
                {shortName(m)}
              </Link>
            </span>
          ))}
          .
        </p>
      </div>
      <div className={clsx(layout.line, layout.g12)}>
        <Action as={Link} to="/models">Browse All Models</Action>
        <Action as={Link} variant="primary" to={compareLink(leaders)}>
          <GitCompareArrows />
          Compare top three
        </Action>
      </div>
      <CollectionModels group={group} />
      <ModelQuestions
        groups={[
          {
            label: 'How are these models ranked?',
            content: (
              <p>
                The initial order uses illustrative weekly usage for {group.name.toLowerCase()}. Use the
                sort menu to order the same selection by release, price or context length.
              </p>
            ),
          },
          ...(longest.context
            ? [
                {
                  label: 'Which model has the largest context window?',
                  content: (
                    <p>
                      <Link className={layout.link} to={modelPath(longest)}>
                        {shortName(longest)}
                      </Link>{' '}
                      supports up to {lengthLabel(longest.context)} tokens, the largest context window in
                      this collection.
                    </p>
                  ),
                },
              ]
            : []),
          {
            label: 'How can I compare models from different collections?',
            content: (
              <p>
                Pin the models you want to keep, then open{' '}
                <Link className={layout.link} to="/components#pinned-models">
                  Pinned models
                </Link>{' '}
                and choose Compare pinned.
              </p>
            ),
          },
        ]}
      />
      <section className={clsx(layout.stack, layout.g16, styles.relatedCollections)}>
        <h2>Explore more collections</h2>
        <nav className={clsx(layout.line, layout.g12)} aria-label="Explore more collections">
          {collections
            .filter((item) => item !== group)
            .map((item) => (
              <Link className={layout.link} key={item.slug} to={collectionPath(item.slug)}>
                {item.name}
              </Link>
            ))}
        </nav>
      </section>
    </div>
  )
}

export default function Collections() {
  const { slug } = useParams()
  if (slug) {
    const group = collections.find((item) => item.slug === slug || item.alias === slug)
    return group ? <CollectionDetail key={group.slug} group={group} /> : <NotFound item="Collection" />
  }
  return (
    <div className={clsx(layout.wrap, styles.collections, layout.stack, layout.g32)}>
      <div className={clsx(layout.stack, layout.g4)}>
        <h1>AI Model Collections</h1>
        <p className={layout.muted}>Model rankings updated January 2027.</p>
        <p>
          Pick a collection to compare pricing, context length and throughput, then explore the providers
          behind each model. Rankings in this local catalog use sample usage data.
        </p>
      </div>
      <div className={clsx(layout.grid, layout.two,styles.collectionGrid)}>
        {collections.map((group) => (
          <Link key={group.slug} to={collectionPath(group.slug)} className={clsx(layout.panel, layout.panelLink, layout.stack)}>
            <h2>{group.title}</h2>
            <p className={layout.muted}>{group.description}</p>
            <p>
              {group.items.length} models, ranked by weekly usage. Top models include{' '}
              {group.items.slice(0, 2).map(shortName).join(' and ')}.
            </p>
            <strong className={layout.row}>
              View collection <ArrowRight />
            </strong>
          </Link>
        ))}
      </div>
    </div>
  )
}
