import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import styles from './forms.module.css'

interface FieldOptions {
  label?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  className?: string
}
type FieldControl = Pick<ComponentProps<'input'>, 'aria-describedby' | 'aria-invalid'> & { id: string }
export interface FieldProps extends FieldOptions, Omit<FieldControl, 'id'> {
  id?: string
  required?: boolean
  children: (control: FieldControl) => ReactNode
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
  id,
  required,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: FieldProps) {
  const generated = useId()
  const controlId = id ?? generated
  const message = error || hint
  const hintId = generated + '-message'
  return (
    <div className={clsx(styles.field, className)} data-slot="field">
      {label != null && (
        <label htmlFor={controlId}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {children({
        id: controlId,
        'aria-describedby': [describedBy, message && hintId].filter(Boolean).join(' ') || undefined,
        'aria-invalid': error ? true : invalid,
      })}
      {message && (
        <div id={hintId} role={error ? 'alert' : undefined} className={styles.message}>
          {message}
        </div>
      )}
    </div>
  )
}

export type InputProps = Omit<ComponentProps<'input'>, 'children' | 'prefix'> &
  FieldOptions & {
    prefix?: ReactNode
    suffix?: ReactNode
    revealPassword?: boolean
    showLabel?: string
    hideLabel?: string
  }

export function Input({
  label,
  hint,
  error,
  className,
  prefix,
  suffix,
  type,
  revealPassword = true,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  ...props
}: InputProps) {
  const [visible, setVisible] = useState(false)
  const password = type === 'password' && revealPassword
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      className={className}
      required={props.required}
      id={props.id}
      aria-describedby={props['aria-describedby']}
      aria-invalid={props['aria-invalid']}
    >
      {(control) => (
        <div data-slot="input" className={styles.input}>
          {prefix}
          <input {...props} {...control} type={password && visible ? 'text' : type} />
          {password && (
            <Button
              variant="ghost"
              size="icon"
              disabled={props.disabled}
              aria-label={visible ? hideLabel : showLabel}
              aria-controls={control.id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          )}
          {suffix}
        </div>
      )}
    </Field>
  )
}

export type TextAreaProps = Omit<ComponentProps<'textarea'>, 'children'> & FieldOptions

export function TextArea({ label, hint, error, className, ...props }: TextAreaProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      className={className}
      required={props.required}
      id={props.id}
      aria-describedby={props['aria-describedby']}
      aria-invalid={props['aria-invalid']}
    >
      {(control) => (
        <textarea data-slot="textarea" rows={3} {...props} {...control} className={styles.textarea} />
      )}
    </Field>
  )
}
