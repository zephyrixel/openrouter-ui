import type { ComponentProps, ReactElement } from 'react'
import clsx from 'clsx'
import { normalizeOption, type SelectionProps, type OptionValue } from './options.js'
import { positionChoice } from './revealSelection.js'
import styles from './controls.module.css'

export type ChoicesProps<T extends OptionValue = string> = SelectionProps<T> &
  Omit<ComponentProps<'div'>, 'children' | 'onChange'> & {
    kind?: 'segmented' | 'tabs' | 'chips'
  }

// Infer label-only options as strings without widening numeric values.
export function Choices<T extends string>(props: ChoicesProps<T>): ReactElement
export function Choices<T extends OptionValue>(props: ChoicesProps<T>): ReactElement
export function Choices<T extends OptionValue>({
  items,
  value,
  onChange,
  label,
  kind = 'segmented',
  disabled,
  className,
  ...props
}: ChoicesProps<T>) {
  return (
    <div
      data-slot={kind}
      role="group"
      aria-label={label}
      className={clsx(styles[kind], className)}
      {...props}
    >
      {items.map((item) => {
        const {
          label: name,
          value: id,
          icon: Icon,
          count,
          disabled: unavailable,
        } = normalizeOption<T>(item)
        const selected = id === value
        return (
          <button
            type="button"
            key={`${typeof id}:${id}`}
            ref={kind !== 'chips' && selected ? positionChoice : undefined}
            disabled={disabled || unavailable}
            aria-pressed={selected}
            aria-label={name}
            onClick={() => onChange(id)}
          >
            {Icon && <Icon />}
            <span>{name}</span>
            {count !== undefined && <span className={styles.count}>{count}</span>}
          </button>
        )
      })}
    </div>
  )
}
