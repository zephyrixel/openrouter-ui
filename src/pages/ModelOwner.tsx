import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import styles from './owner.module.css'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Brand } from '../components/Brand'
import { ModelCard } from '../components/Models'
import { ModelQuestions } from '../components/ModelQuestions'
import { NotFound } from '../components/PageParts'
import { TrendChart } from '../components/TrendChart'
import {
  compareLink,
  lengthLabel,
  modelPath,
  released,
  shortName,
  type Model,
} from '../data/catalog'
import { owners } from '../data/owners'
import { byUsage } from '../data/examples'
import { Button } from '../ui'

const firstPage = 30
function Inventory({ items }: { items: Model[] }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? items : items.slice(0, firstPage)
  return (
    <section aria-label="Models">
      <ul className={styles.ownerModels} id="owner-inventory">
        {visible.map((model) => (
          <li key={model.id}>
            <ModelCard summary model={model} />
          </li>
        ))}
      </ul>
      {items.length > firstPage && (
        <Button
          className={styles.inventoryToggle}
          aria-expanded={expanded}
          aria-controls="owner-inventory"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp />
              Show fewer models
            </>
          ) : (
            <>
              <ChevronDown />
              Show all {items.length} models
            </>
          )}
        </Button>
      )}
    </section>
  )
}

function ModelLink({ model }: { model: Model }) {
  return (
    <Link className={layout.link} to={modelPath(model)}>
      {shortName(model)}
    </Link>
  )
}

export default function ModelOwner() {
  const { owner } = useParams()
  const author = owners.find(entry => entry.id === owner)
  if (!author) return <NotFound item="Model author" />

  const { id, name } = author
  const items = author.items.toSorted((a,b) => b.created.localeCompare(a.created))
  const newest = items[0]
  const longest = items.reduce((a, b) => (a.context >= b.context ? a : b))
  const leaders = items.toSorted(byUsage).slice(0, 4)
  const series = leaders.map(shortName)
  const formats = [...new Set(items.flatMap((m) => m.output))]
  const outputs = new Intl.ListFormat('en').format(formats)
  const catalog = '/models?series=' + id

  return (
    <div className={clsx(layout.wrap, styles.ownerPage, layout.stack, layout.g24)} key={id}>
      <div className={clsx(layout.stack, layout.g12)}>
        <h1 className={clsx(layout.row, layout.g12)}>
          <Brand name={id} size={24} />
          {name}
        </h1>
        <p>
          Explore {items.length} {name} {items.length === 1 ? 'model' : 'models'} available through the{' '}
          <Link className={layout.link} to="/docs">
            OpenRouter unified API
          </Link>
          . This catalog includes {outputs} output. Compare release dates, context windows and pricing,
          or open a model to see its providers and supported parameters.
        </p>
      </div>
      <div className={clsx(layout.spread, styles.inventoryLinks)}>
        <span className={layout.muted}>Latest release · {released(newest)}</span>
        <Link className={clsx(layout.link, layout.row)} to={catalog}>
          Filter in Models <ArrowRight />
        </Link>
      </div>
      <TrendChart
        title={name + ' model usage'}
        unit="B"
        series={series}
        height={series.length > 1 ? 252 : 280}
      />
      <Inventory items={items} />
      {leaders.length > 1 && (
        <section className={clsx(layout.stack, layout.g12)}>
          <h2>Popular comparisons</h2>
          {leaders.slice(1).map((m) => (
            <Link key={m.id} className={clsx(layout.row, layout.link)} to={compareLink([leaders[0], m])}>
              {shortName(leaders[0])} vs {shortName(m)} <ArrowRight />
            </Link>
          ))}
        </section>
      )}
      <ModelQuestions
        groups={[
          {
            label: 'How do I try ' + name + ' models?',
            content: (
              <p>
                Open a model and select Try this model to start a local chat preview. For example, try{' '}
                <ModelLink model={newest} />.
              </p>
            ),
          },
          ...(longest.context
            ? [
                {
                  label: 'Which ' + name + ' model has the largest context window?',
                  content: (
                    <p>
                      <ModelLink model={longest} /> supports up to {lengthLabel(longest.context)} tokens
                      in this catalog.
                    </p>
                  ),
                },
              ]
            : []),
          {
            label: 'What is the newest ' + name + ' model on OpenRouter?',
            content: (
              <p>
                <ModelLink model={newest} /> was released on {released(newest)}.
              </p>
            ),
          },
        ]}
      />
    </div>
  )
}
