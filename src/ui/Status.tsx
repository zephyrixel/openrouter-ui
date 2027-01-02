import type { ComponentProps, ReactNode } from 'react'
import clsx from 'clsx'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import styles from './status.module.css'

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
export interface BadgeProps extends ComponentProps<'span'> {
  tone?: Tone
  dot?: boolean
}

export function Badge({ tone = 'neutral', dot, children, className, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      className={clsx(styles.tone, styles.badge, className)}
      {...props}
    >
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  )
}

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert }
export interface AlertProps extends Omit<ComponentProps<'div'>, 'title'> {
  title?: ReactNode
  tone?: keyof typeof icons
  action?: ReactNode
}

export function Alert({ tone = 'info', title, children, action, className, ...props }: AlertProps) {
  const Icon = icons[tone]
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      className={clsx(styles.tone, styles.alert, className)}
      role={tone === 'danger' ? 'alert' : 'status'}
      {...props}
    >
      <Icon aria-hidden="true" />
      <div>
        {title && <strong>{title}</strong>}
        {children}
      </div>
      {action}
    </div>
  )
}

export interface StatCardProps extends Omit<ComponentProps<'div'>, 'title'> {
  label: ReactNode
  value: ReactNode
  icon?: ReactNode
  detail?: ReactNode
}

export function StatCard({ label, value, icon, detail, children, className, ...props }: StatCardProps) {
  return (
    <div data-slot="stat-card" className={clsx(styles.stat, className)} {...props}>
      <div className={styles.meta}>
        {label}
        {icon}
      </div>
      <strong>{value}</strong>
      {detail != null && <div className={styles.meta}>{detail}</div>}
      {children}
    </div>
  )
}

export interface ProgressProps {
  label: string
  value: number
  max?: number
  tone?: Tone
  valueText?: string
  hideLabel?: boolean
  className?: string
}

export function Progress({
  label,
  value,
  max = 100,
  tone = 'accent',
  valueText,
  hideLabel,
  className,
}: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const current = Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : 0
  const percent = (current / limit) * 100
  const text = valueText ?? Math.round(percent) + '%'
  return (
    <div data-slot="progress" data-tone={tone} className={clsx(styles.tone, styles.progress, className)}>
      {!hideLabel && (
        <div>
          {label}
          <span>{text}</span>
        </div>
      )}
      <div
        className={styles.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={current}
        aria-valuetext={text}
      >
        <span style={{ width: percent + '%' }} />
      </div>
    </div>
  )
}
