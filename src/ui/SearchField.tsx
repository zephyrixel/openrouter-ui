import type { ComponentProps } from 'react'
import clsx from 'clsx'
import { Search, X } from 'lucide-react'
import { Button } from './Button.js'
import styles from './controls.module.css'

export interface SearchFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children'
> {
  value: string
  onChange: (value: string) => void
  clearLabel?: string
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Search models...',
  clearLabel = 'Clear search',
  className,
  disabled,
  readOnly,
  ...props
}: SearchFieldProps) {
  return (
    <div
      data-slot="search-field"
      className={clsx(styles.field, className)}
      data-disabled={disabled || undefined}
      onPointerDown={(event) => {
        if (event.button !== 0 || disabled || (event.target as Element).closest('input, button')) return
        event.preventDefault()
        event.currentTarget.querySelector('input')?.focus()
      }}
    >
      <Search />
      <input
        aria-label={props['aria-labelledby'] ? undefined : placeholder.replace(/\.\.\.$/, '')}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        readOnly={readOnly}
        {...props}
      />
      {value && !readOnly && !disabled && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={clearLabel}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.currentTarget.parentElement?.querySelector('input')?.focus()
            onChange('')
          }}
        >
          <X />
        </Button>
      )}
    </div>
  )
}
