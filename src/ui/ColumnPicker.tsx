import { Columns3 } from 'lucide-react'
import { Button } from './Button.js'
import { CheckRow } from './CheckRow.js'
import { Popover } from './Popover.js'
import styles from './popover.module.css'

export interface ColumnOption {
  key: string
  header: string
  /** Keep this column's visibility fixed in ColumnPicker. */
  locked?: boolean
}

export interface ColumnPickerProps {
  columns: readonly ColumnOption[]
  hiddenKeys: readonly string[]
  onChange: (hidden: string[]) => void
  label?: string
  resetLabel?: string
  closeLabel?: string
  className?: string
}

export function ColumnPicker({
  columns,
  hiddenKeys,
  onChange,
  label = 'Columns',
  resetLabel = 'Show all',
  closeLabel,
  className,
}: ColumnPickerProps) {
  const hidden = new Set(hiddenKeys)
  const visible = columns.filter((column) => !hidden.has(column.key)).length
  const optional = new Set(columns.filter((column) => !column.locked).map((column) => column.key))
  const reset = hiddenKeys.filter((key) => !optional.has(key))
  return (
    <Popover
      title={label}
      closeLabel={closeLabel}
      className={styles.columns}
      trigger={
        <Button className={className}>
          <Columns3 />
          {label}
        </Button>
      }
      footer={
        <Button
          variant="ghost"
          disabled={reset.length === hiddenKeys.length}
          onClick={() => onChange(reset)}
        >
          {resetLabel}
        </Button>
      }
    >
      {columns.map(({ key, header, locked }) => (
        <CheckRow
          key={key}
          label={header}
          checked={!hidden.has(key)}
          disabled={locked || (visible <= 1 && !hidden.has(key))}
          onChange={(show) =>
            onChange(show ? hiddenKeys.filter((k) => k !== key) : [...hiddenKeys, key])
          }
        />
      ))}
    </Popover>
  )
}
