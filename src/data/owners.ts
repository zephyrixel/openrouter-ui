import { models, owner, type Model } from './catalog'

const names: Record<string, string> = {
  openrouter: 'OpenRouter',
  rekaai: 'Reka AI',
  gryphe: 'Gryphe',
  unbiased: 'Unbiased',
}

const groups = new Map<string,Model[]>()
for (const model of models) {
  const id = owner(model)
  const group = groups.get(id)
  if (group) group.push(model)
  else groups.set(id, [model])
}

export const owners = Array.from(groups, ([id, items]) => ({
  id,
  name: names[id] ?? items[0].name.split(': ')[0],
  items,
}))
