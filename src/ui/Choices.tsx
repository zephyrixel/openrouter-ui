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
  onKeyDown,
  ...props
}: ChoicesProps<T>) {
  const options = items.map(normalizeOption<T>)
  const tabbable =
    options.find((option) => option.value === value && !option.disabled) ??
    options.find((option) => !option.disabled)
  return (
    <div
      data-slot={kind}
      role="group"
      aria-label={label}
      className={clsx(styles[kind], className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || kind === 'chips' || event.altKey || event.ctrlKey || event.metaKey)
          return
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        const group = event.currentTarget
        const buttons = group.querySelectorAll<HTMLButtonElement>('button:enabled')
        const index = Array.from(buttons).findIndex((button) => button === event.target)
        if (index < 0) return
        event.preventDefault()
        const rtl = getComputedStyle(group).direction === 'rtl'
        const delta = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1
        let next = (index + delta + buttons.length) % buttons.length
        if (event.key === 'Home') next = 0
        if (event.key === 'End') next = buttons.length - 1
        if (next === index) return
        buttons[next].focus({ preventScroll: true })
        buttons[next].click()
      }}
      {...props}
    >
      {options.map((item) => {
        const { label: name, value: id, icon: Icon, count, disabled: unavailable } = item
        const selected = id === value
        return (
          <button
            type="button"
            key={`${typeof id}:${id}`}
            ref={kind !== 'chips' && selected ? positionChoice : undefined}
            disabled={disabled || unavailable}
            tabIndex={kind === 'chips' || item === tabbable ? undefined : -1}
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
