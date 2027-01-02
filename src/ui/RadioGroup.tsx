import type { ReactElement } from 'react'
import { useId } from 'react'
import clsx from 'clsx'
import { normalizeOption, type OptionValue, type SelectionProps } from './options.js'
import styles from './forms.module.css'

export interface RadioGroupProps<T extends OptionValue = string> extends SelectionProps<T> {
  name?: string
  form?: string
  required?: boolean
  inline?: boolean
}

export function RadioGroup<T extends string>(props: RadioGroupProps<T>): ReactElement
export function RadioGroup<T extends OptionValue>(props: RadioGroupProps<T>): ReactElement
export function RadioGroup<T extends OptionValue>({
  label,
  items,
  value,
  onChange,
  name,
  form,
  required,
  disabled,
  inline,
  className,
}: RadioGroupProps<T>) {
  const id = useId()
  return (
    <fieldset className={clsx(styles.radios, className)} disabled={disabled} data-slot="radio-group">
      <legend>{label}</legend>
      <div data-inline={inline || undefined}>
        {items.map((item) => {
          const option = normalizeOption<T>(item)
          const Icon = option.icon
          return (
            <label key={typeof option.value + ':' + option.value}>
              <input
                type="radio"
                name={name ?? id}
                form={form}
                required={required}
                disabled={option.disabled}
                checked={value === option.value}
                value={option.value}
                onChange={() => onChange(option.value)}
              />
              {Icon && <Icon />}
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
