import { sample, type Model } from './catalog'
import { byUsage } from './examples'

export const sorters: Record<string, (a: Model, b: Model) => number> = {
  'Most Popular': byUsage,
  Newest: (a, b) => b.created.localeCompare(a.created),
  Oldest: (a, b) => a.created.localeCompare(b.created),
  'Context: High to Low': (a, b) => b.context - a.context,
  'Lowest input price': (a, b) => cost(a.prompt) - cost(b.prompt),
  'Highest input price': (a, b) => b.prompt - a.prompt,
  'Highest output price': (a, b) => b.completion - a.completion,
  'Lowest output price': (a, b) => cost(a.completion) - cost(b.completion),
  'Context: Low to High': (a, b) => a.context - b.context,
  'Pricing: Low to High': (a, b) => cost(a.prompt + a.completion) - cost(b.prompt + b.completion),
  'Pricing: High to Low': (a, b) => b.prompt + b.completion - a.prompt - a.completion,
  'Throughput: High to Low': (a, b) => sample(b.id) - sample(a.id),
  'Throughput: Low to High': (a, b) => sample(a.id) - sample(b.id),
  'Name: A to Z': (a, b) => a.name.localeCompare(b.name),
}
function cost(value: number) {
  return value < 0 ? Infinity : value
}
