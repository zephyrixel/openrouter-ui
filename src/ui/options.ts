import type { ComponentType } from 'react'

export type OptionValue = string | number
export type OptionIcon = ComponentType<{ className?: string }>
type LabelOption<T extends OptionValue> = { value?: never; label: T & string }

export type Option<T extends OptionValue> = {
  disabled?: boolean
  icon?: OptionIcon
  count?: number
} & ({ value: T; label: string } | LabelOption<T>)

export interface SelectionProps<T extends OptionValue> {
  items: readonly (T | Option<T>)[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
  disabled?: boolean
}

function usesLabel<T extends OptionValue>(option: Option<T>): option is LabelOption<T> {
  return option.value === undefined
}

export function normalizeOption<T extends OptionValue>(
  item: T | Option<T>,
): { value: T; label: string; icon?: OptionIcon; count?: number; disabled?: boolean } {
  if (typeof item !== 'object') return { value: item, label: String(item) }
  return { ...item, value: usesLabel(item) ? item.label : item.value }
}
