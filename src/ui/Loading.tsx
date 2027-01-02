import type { ComponentProps } from 'react'
import clsx from 'clsx'
import styles from './loading.module.css'

export interface SpinnerProps extends ComponentProps<'span'> {
  label?: string
}
export function Spinner({ label, className, ...props }: SpinnerProps) {
  return (
    <span
      data-slot="spinner"
      className={clsx(styles.spinner, className)}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={!label}
      {...props}
    />
  )
}

export interface SkeletonProps extends ComponentProps<'span'> {
  lines?: number
}
export function Skeleton({ lines = 1, className, ...props }: SkeletonProps) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={clsx(styles.skeleton, className)}
      {...props}
    >
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  )
}
