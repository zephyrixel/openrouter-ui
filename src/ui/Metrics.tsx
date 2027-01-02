import type { ReactNode } from 'react'
import clsx from 'clsx'
import { Progress, type Tone } from './Status.js'
import { Empty } from './Empty.js'
import styles from './metrics.module.css'

export interface CapacityItem {
  label: string
  value: number
  /** Null indicates an unlimited resource. */
  max: number | null
  valueText?: string
  tone?: Tone
  detail?: ReactNode
}

export interface CapacityMeterProps {
  label: string
  items: readonly CapacityItem[]
  compact?: boolean
  /** Fraction at which to start warning. Defaults to 0.8. */
  warningAt?: number
  className?: string
}

export function CapacityMeter({
  label,
  items,
  warningAt = 0.8,
  compact,
  className,
}: CapacityMeterProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="capacity-meter"
      data-compact={compact || undefined}
      className={clsx(styles.capacity, className)}
    >
      {items.map(({ label, value, max, valueText, tone, detail }) => {
        const used = Number.isFinite(value) ? Math.max(0, value) : 0
        const limit = max == null || !Number.isFinite(max) ? null : Math.max(0, max)
        const text = valueText ?? used + ' / ' + (limit ?? '∞')
        const status =
          limit == null
            ? 'neutral'
            : used >= limit
              ? 'danger'
              : used >= limit * warningAt
                ? 'warning'
                : 'success'
        return (
          <div key={label} className={styles.resource}>
            <div>
              {label}
              <strong>{text}</strong>
            </div>
            {limit != null && limit > 0 && (
              <Progress
                hideLabel
                label={label}
                valueText={text}
                value={used}
                max={limit}
                tone={tone ?? status}
              />
            )}
            {detail != null && <small>{detail}</small>}
          </div>
        )
      })}
    </div>
  )
}

export interface DistributionItem {
  label: string
  value: number
  color?: string
}

export interface DistributionChartProps {
  label: string
  items: readonly DistributionItem[]
  variant?: 'donut' | 'bar'
  totalLabel?: string
  formatValue?: (value: number) => string
  formatPercent?: (fraction: number) => string
  empty?: ReactNode
  onSelect?: (item: DistributionItem) => void
  className?: string
}

const palette = [
  'var(--oru-accent)',
  'var(--oru-blue)',
  'var(--oru-green)',
  'var(--oru-warning)',
  'var(--oru-red)',
  'var(--oru-muted)',
]

export function DistributionChart({
  label,
  items,
  variant = 'donut',
  totalLabel = 'Total',
  formatValue = String,
  formatPercent = (fraction) => Math.round(fraction * 1000) / 10 + '%',
  empty,
  className,
  onSelect,
}: DistributionChartProps) {
  const parts = items.map((item, index) => ({
    item,
    color: item.color ?? palette[index % palette.length],
    value: Number.isFinite(item.value) && item.value > 0 ? item.value : 0,
  }))
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  if (!total) return empty ?? <Empty title="No data" />
  let offset = 0
  const segments = parts.map((part) => {
    const fraction = part.value / total
    const start = offset
    offset += fraction
    return { ...part, fraction, start }
  })
  return (
    <div
      className={clsx(styles.chart, className)}
      role="group"
      aria-label={label}
      data-slot="distribution-chart"
    >
      <div className={styles.content} data-variant={variant}>
        <div className={styles.graph}>
          {variant === 'donut' ? (
            <svg viewBox="0 0 100 100" aria-hidden="true" fill="none">
              {segments.map(
                ({ item, color, fraction, start }) =>
                  fraction > 0 && (
                    <circle
                      key={item.label}
                      cx={50}
                      cy={50}
                      r={43}
                      pathLength={100}
                      stroke={color}
                      strokeDasharray={fraction * 100 + ' 100'}
                      strokeDashoffset={-start * 100}
                      transform="rotate(-90 50 50)"
                    />
                  ),
              )}
            </svg>
          ) : (
            <div className={styles.bar} aria-hidden="true">
              {segments.map(({ item, color, fraction }) => (
                <span key={item.label} style={{ width: fraction * 100 + '%', backgroundColor: color }} />
              ))}
            </div>
          )}
          <div className={styles.total}>
            {totalLabel}
            <strong>{formatValue(total)}</strong>
          </div>
        </div>
        <ul className={styles.legend}>
          {segments.map(({ item, color, value, fraction }) => {
            const content = (
              <>
                <i aria-hidden="true" style={{ backgroundColor: color }} />
                <span>{item.label}</span>
                <strong>{formatValue(value)}</strong>
                <small>{formatPercent(fraction)}</small>
              </>
            )
            return (
              <li key={item.label}>
                {onSelect ? (
                  <button type="button" onClick={() => onSelect(item)}>
                    {content}
                  </button>
                ) : (
                  <div>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
