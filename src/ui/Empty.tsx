import type { ComponentProps, ReactNode } from 'react'
import clsx from 'clsx'
import { SearchX } from 'lucide-react'
import styles from './controls.module.css'

export interface EmptyProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  icon?: ReactNode
}

export function Empty({ title, icon = <SearchX />, children, className, ...props }: EmptyProps) {
  return (
    <div data-slot="empty" className={clsx(styles.empty, className)} {...props}>
      {icon}
      <h3>{title}</h3>
      {children}
    </div>
  )
}
