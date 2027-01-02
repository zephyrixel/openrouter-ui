import { useId, type ComponentProps, type ReactNode } from 'react'
import { Switch } from '@base-ui/react/switch'
import clsx from 'clsx'
import styles from './forms.module.css'
import controls from './controls.module.css'

export type ToggleProps = Pick<
  ComponentProps<typeof Switch.Root>,
  | 'id'
  | 'name'
  | 'form'
  | 'value'
  | 'inputRef'
  | 'required'
  | 'readOnly'
  | 'disabled'
  | 'aria-describedby'
> & {
  label: ReactNode
  hideLabel?: boolean
  description?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function Toggle({
  label,
  hideLabel,
  description,
  checked,
  onChange,
  className,
  'aria-describedby': describedBy,
  ...props
}: ToggleProps) {
  const id = useId()
  return (
    <label
      className={clsx(styles.toggle, hideLabel && styles.toggleOnly, className)}
      data-slot="toggle"
      data-disabled={props.disabled || undefined}
    >
      <span className={hideLabel ? controls.srOnly : undefined}>
        <span id={id}>{label}</span>
        {description && (
          <span className={styles.message} id={id + '-hint'}>
            {description}
          </span>
        )}
      </span>
      <Switch.Root
        {...props}
        className={styles.track}
        checked={checked}
        onCheckedChange={onChange}
        aria-labelledby={id}
        aria-describedby={
          [describedBy, description && id + '-hint'].filter(Boolean).join(' ') || undefined
        }
      >
        <Switch.Thumb className={styles.thumb} />
      </Switch.Root>
    </label>
  )
}
