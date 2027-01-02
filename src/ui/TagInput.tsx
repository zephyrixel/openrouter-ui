import { useRef, type ComponentProps } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { Field, type FieldProps } from './Field.js'
import styles from './forms.module.css'

export type TagInputProps = Omit<FieldProps, 'children'> &
  Pick<
    ComponentProps<'input'>,
    'name' | 'form' | 'disabled' | 'readOnly' | 'placeholder' | 'aria-label'
  > & {
    value: readonly string[]
    onChange: (tags: string[]) => void
    removeLabel?: (tag: string) => string
  }

const separators = /[,，;；\r\n\t]+/

export function TagInput({
  value,
  onChange,
  removeLabel = (tag) => 'Remove ' + tag,
  disabled,
  readOnly,
  name,
  form,
  placeholder,
  'aria-label': ariaLabel,
  ...field
}: TagInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const editable = !disabled && !readOnly

  function add(element: HTMLInputElement, text = element.value) {
    const tags = new Set(value)
    for (const tag of text.split(separators)) {
      const trimmed = tag.trim()
      if (trimmed) tags.add(trimmed)
    }
    element.value = ''
    if (tags.size !== value.length) onChange([...tags])
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index))
    input.current?.focus()
  }

  return (
    <Field {...field}>
      {(control) => (
        <div
          className={clsx(styles.input, styles.tags)}
          data-slot="tag-input"
          onClick={(event) => {
            if (event.target === event.currentTarget) input.current?.focus()
          }}
        >
          {value.map((tag, index) => (
            <span key={tag} className={styles.tag}>
              <span>{tag}</span>
              {editable && (
                <button
                  type="button"
                  aria-label={removeLabel(tag)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => remove(index)}
                >
                  <X />
                </button>
              )}
              {name && <input type="hidden" disabled={disabled} name={name} form={form} value={tag} />}
            </span>
          ))}
          <input
            {...control}
            aria-label={ariaLabel}
            ref={input}
            form={form}
            disabled={disabled}
            readOnly={readOnly}
            required={field.required && !value.length}
            placeholder={value.length ? undefined : placeholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            onBlur={(event) => {
              if (editable && !event.currentTarget.parentElement?.contains(event.relatedTarget))
                add(event.currentTarget)
            }}
            onKeyDown={(event) => {
              if (!editable || event.nativeEvent.isComposing || event.keyCode === 229) return
              const element = event.currentTarget
              if (event.key === 'Enter' || separators.test(event.key)) {
                if (event.key === 'Enter' && !element.value.trim()) return
                event.preventDefault()
                add(element)
              } else if (event.key === 'Backspace' && !element.value && value.length && !event.repeat) {
                event.preventDefault()
                remove(value.length - 1)
              }
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData('text')
              if (!editable || !separators.test(pasted)) return
              event.preventDefault()
              const element = event.currentTarget
              const { value, selectionStart, selectionEnd } = element
              add(element, value.slice(0, selectionStart ?? 0) + pasted + value.slice(selectionEnd ?? 0))
            }}
          />
        </div>
      )}
    </Field>
  )
}
