import type { ReactNode } from 'react'
import { Accordion } from '@base-ui/react/accordion'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import type { OptionIcon } from './options.js'
import styles from './controls.module.css'

export interface Group {
  label: string
  value?: string
  icon?: OptionIcon
  content: ReactNode
  active?: boolean
  disabled?: boolean
}

export interface SectionsProps {
  groups: readonly Group[]
  initial?: readonly string[]
  value?: string[]
  onChange?: (value: string[]) => void
  className?: string
  disabled?: boolean
}

export function Sections({ groups, initial, value, onChange, className, disabled }: SectionsProps) {
  return (
    <Accordion.Root<string>
      data-slot="sections"
      multiple
      disabled={disabled}
      defaultValue={initial && [...initial]}
      value={value}
      onValueChange={onChange}
      className={clsx(styles.sections, className)}
    >
      {groups.map(({ label, value = label, content, icon: Icon, active, disabled }) => (
        <Accordion.Item key={value} value={value} disabled={disabled}>
          <Accordion.Header>
            <Accordion.Trigger
              data-slot="section-trigger"
              className={clsx(styles.sectionTrigger, active && styles.active)}
            >
              {Icon && <Icon />}
              {label}
              <ChevronDown className={styles.chev} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel data-slot="section-panel" className={styles.sectionPanel}>
            <div>{content}</div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
