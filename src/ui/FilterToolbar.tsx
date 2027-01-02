import type { ReactNode } from 'react'
import { List, Table2 } from 'lucide-react'
import clsx from 'clsx'
import layout from './toolbar.module.css'
import { Choices } from './Choices.js'

export interface DisplayMode {
  label?: string
  listLabel?: string
  tableLabel?: string
  value: string
  onChange: (value: string) => void
}

export interface FilterToolbarProps {
  search?: ReactNode
  mobileLayout?: 'compact' | 'stacked'
  display?: DisplayMode
  children?: ReactNode
  className?: string
}

export function FilterToolbar({
  search,
  display,
  children,
  className,
  mobileLayout = 'compact',
}: FilterToolbarProps) {
  return (
    <div
      data-slot="toolbar"
      data-mobile-layout={mobileLayout}
      className={clsx(layout.toolbar, search && layout.searchable, className)}
    >
      {search}
      {children != null && (
        <div data-slot="toolbar-filters" className={layout.filters}>
          {children}
        </div>
      )}
      {display && (
        <Choices
          label={display.label ?? 'Display format'}
          items={[
            { value: 'List', label: display.listLabel ?? 'List', icon: List },
            { value: 'Table', label: display.tableLabel ?? 'Table', icon: Table2 },
          ]}
          value={display.value}
          onChange={display.onChange}
        />
      )}
    </div>
  )
}
