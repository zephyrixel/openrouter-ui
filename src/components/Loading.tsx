import { Skeleton } from '../ui/Loading'
import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import styles from './loading.module.css'

export function Loading({ search = false }: { search?: boolean }) {
  return (
    <div className={clsx(layout.muted, search ? layout.pad : [layout.wrap, layout.page])} role="status">
      {search ? 'Loading search…' : 'Loading…'}
      <Skeleton className={styles.lines} lines={3} />
    </div>
  )
}
