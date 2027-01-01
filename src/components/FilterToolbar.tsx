import type { ReactNode } from 'react'
import { List, Table2 } from 'lucide-react'
import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import { Choices } from '../ui'

export interface DisplayMode {
  value: string
  onChange: (value: string) => void
}

interface FilterToolbarProps {
  search?: ReactNode
  display?: DisplayMode
  children: ReactNode
  className?: string
}

export function FilterToolbar({ search, display, children, className }: FilterToolbarProps) {
  return (
    <div data-slot="toolbar" className={clsx(layout.toolbar, search && layout.searchable, className)}>
      {search}
      <div className={layout.filters}>{children}</div>
      {display && (
        <Choices
          label="Display format"
          items={[{ label: 'List', icon: List }, { label: 'Table', icon: Table2 }]}
          {...display}
        />
      )}
    </div>
  )
}
