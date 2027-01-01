import { modalities, modeCounts } from '../data/catalog'
import { Choices } from '../ui'
import { modeIcons } from './Brand'

type ModalityTabsProps = {
  value: string
  onChange: (value: string) => void
  label?: string
  display?: 'icons' | 'counts' | 'both'
  includeAll?: boolean
}

export function ModalityTabs({
  value,
  onChange,
  label = 'Output modality',
  display = 'icons',
  includeAll,
}: ModalityTabsProps) {
  const items = modalities.map(name => ({
    label: name,
    icon: display !== 'counts' ? modeIcons[name.toLowerCase()] : undefined,
    count: display !== 'icons' ? modeCounts[name] : undefined,
  }))

  return (
    <Choices
      label={label}
      kind="tabs"
      value={value}
      onChange={onChange}
      items={includeAll ? ['All', ...items] : items}
    />
  )
}
