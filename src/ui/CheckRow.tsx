import type { ComponentProps, ReactNode } from 'react'
import { Checkbox } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import clsx from 'clsx'
import styles from './controls.module.css'

export type CheckRowProps = Pick<
  ComponentProps<typeof Checkbox.Root>,
  | 'id'
  | 'name'
  | 'form'
  | 'value'
  | 'readOnly'
  | 'required'
  | 'disabled'
  | 'indeterminate'
  | 'inputRef'
  | 'aria-describedby'
> & {
  label: ReactNode
  hideLabel?: boolean
  checked: boolean
  onChange: (checked: boolean) => void
  count?: number
  className?: string
}

export function CheckRow({
  label,
  hideLabel,
  checked,
  onChange,
  count,
  className,
  ...props
}: CheckRowProps) {
  return (
    <label
      data-slot="check-row"
      className={clsx(styles.checkRow, hideLabel && styles.checkOnly, className)}
      data-disabled={props.disabled || undefined}
    >
      <Checkbox.Root checked={checked} onCheckedChange={onChange} className={styles.checkbox} {...props}>
        <Checkbox.Indicator keepMounted>
          {props.indeterminate ? <Minus /> : <Check />}
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span className={hideLabel ? styles.srOnly : undefined}>{label}</span>
      {count !== undefined && <small>{count}</small>}
    </label>
  )
}
