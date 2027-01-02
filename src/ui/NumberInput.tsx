import type { ComponentProps } from 'react'
import { NumberField } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Field, type FieldProps } from './Field.js'
import styles from './forms.module.css'

export type NumberInputProps = Omit<FieldProps, 'children'> &
  Pick<
    ComponentProps<typeof NumberField.Root>,
    | 'name'
    | 'form'
    | 'value'
    | 'defaultValue'
    | 'min'
    | 'max'
    | 'step'
    | 'smallStep'
    | 'largeStep'
    | 'allowOutOfRange'
    | 'format'
    | 'locale'
    | 'disabled'
    | 'readOnly'
  > &
  Pick<ComponentProps<'input'>, 'ref' | 'placeholder' | 'aria-label' | 'autoFocus' | 'inputMode'> & {
    onChange?: (value: number | null) => void
    onCommit?: (value: number | null) => void
    decrementLabel?: string
    incrementLabel?: string
  }

export function NumberInput({
  id,
  label,
  hint,
  error,
  required,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  'aria-label': ariaLabel,
  ref,
  placeholder,
  inputMode,
  autoFocus,
  onChange,
  onCommit,
  decrementLabel,
  incrementLabel,
  ...props
}: NumberInputProps) {
  const name = ariaLabel ?? (typeof label === 'string' ? label : 'value')
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
      aria-describedby={describedBy}
      aria-invalid={invalid}
    >
      {({ id, ...control }) => (
        <NumberField.Root
          {...props}
          id={id}
          required={required}
          onValueChange={onChange}
          onValueCommitted={onCommit}
          data-slot="number-input"
        >
          <NumberField.Group className={clsx(styles.input, styles.stepper)}>
            <NumberField.Decrement
              aria-controls={id}
              aria-label={decrementLabel ?? 'Decrease ' + name}
              render={<Button size="icon" variant="ghost" />}
            >
              <Minus />
            </NumberField.Decrement>
            <NumberField.Input
              {...control}
              ref={ref}
              aria-label={ariaLabel}
              placeholder={placeholder}
              autoFocus={autoFocus}
              inputMode={inputMode}
            />
            <NumberField.Increment
              aria-controls={id}
              aria-label={incrementLabel ?? 'Increase ' + name}
              render={<Button size="icon" variant="ghost" />}
            >
              <Plus />
            </NumberField.Increment>
          </NumberField.Group>
        </NumberField.Root>
      )}
    </Field>
  )
}
