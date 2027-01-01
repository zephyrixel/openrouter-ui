import { appPath, apps, categories, categoryIds, categoryPath } from './apps'
import { match, modelPath, models, owner, shortName, providers, type Model } from './catalog'
import { collectionPath, collections } from './collections'
import { owners } from './owners'

const pages = [
  'Models',
  'Providers',
  'Rankings',
  'Compare',
  'Discover',
  'Chat',
  'Pricing',
  'Apps',
  'Benchmarks',
  'Collections',
  'Components',
  'About',
  'Blog',
  'Docs',
]

export interface Hit {
  label: string
  kind: string
  to: string
  alias?: string
  brand?: string
  model?: Model
}

const destinations: Hit[] = [
  { label: 'Home', kind: 'Page', to: '/' },
  ...pages.map((label) => ({ label, kind: 'Page', to: '/' + label.toLowerCase() })),
  ...owners.map(({ id, name }) => ({ label: name, kind: 'Model author', to: '/' + id, brand: id })),
  ...providers.map(({ name, slug }) => ({
    label: name,
    kind: 'Provider',
    to: '/providers/' + slug,
    brand: slug,
  })),
  ...apps.map((app) => ({ label: app.name, kind: 'App', to: appPath(app) })),
  ...categoryIds.map((id) => ({ label: categories[id], kind: 'App category', to: categoryPath(id) })),
  ...collections.map((group) => ({
    label: group.title,
    kind: 'Collection',
    to: collectionPath(group.slug),
    alias: group.alias && collectionPath(group.alias),
  })),
]

function findModels(term: string) {
  if (!term) return models
  const slug = term.replace(/\s+/g, '-')
  const exact: Model[] = []
  const partial: Model[] = []
  for (const model of models) {
    if (!match(model.name + ' ' + model.id, term)) continue
    const names = [model.id, model.id.split('/')[1], model.name, shortName(model)]
    if (names.some((name) => name.toLowerCase().replace(/\s+/g, '-') === slug)) exact.push(model)
    else partial.push(model)
  }
  return [...exact, ...partial]
}

export function searchResults(query: string, picker: boolean, exclude: string[]): Hit[] {
  const term = query.trim().toLowerCase()
  if (!picker && !term) return []

  const path = term.startsWith('/') ? term : '/' + term
  const hits = picker
    ? []
    : destinations
        .filter((hit) => hit.to === path || hit.alias === path || match(hit.label, term))
        .slice(0, 8)
  if (term === '/') return hits

  for (const model of findModels(term.replace(/^\//, ''))) {
    if (exclude.includes(model.id)) continue
    hits.push({ model, label: model.name, to: modelPath(model), kind: 'Model', brand: owner(model) })
    if (hits.length === 60) break
  }
  return hits
}
