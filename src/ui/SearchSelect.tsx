import { useState, useMemo, useRef, type ReactElement, type ReactNode } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Check, Plus, Search, X } from 'lucide-react'
import { Spinner } from './Loading.js'
import { Button } from './Button.js'
import { Picker, type PickerProps } from './Picker.js'
import { normalizeOption, type OptionValue, type Option } from './options.js'
import styles from './picker.module.css'

interface OptionDetails {
  description?: string
  keywords?: readonly string[]
  detail?: ReactNode
}

export type SearchOption<T extends OptionValue = string> = Option<T> & OptionDetails
type ResultOption<T extends OptionValue> = ReturnType<typeof normalizeOption<T>> & OptionDetails
type Result<T> = T | { create: string }

export type SearchSelectProps<T extends OptionValue = string> = PickerProps & {
  items: readonly (T | SearchOption<T>)[]
  name?: string
  form?: string
  searchPlaceholder?: string
  emptyText?: string
  /** Provide externally filtered items. Called with an empty string on open. */
  onSearch?: (query: string) => void
  loading?: boolean
  loadingText?: string
  /** Shown in place of stale results. Pass a retry action alongside the message. */
  searchError?: ReactNode
  /** Called with the trimmed query. The caller owns creation and the resulting selection. */
  onCreate?: (query: string) => void
  createLabel?: (query: string) => string
  /** Resolve a selected value when it is outside the current result set. */
  getLabel?: (value: T) => string
  clearLabel?: string
  clearSearchLabel?: string
  doneLabel?: string
} & (
    | { multiple?: false; clearable?: false; value: T | null; onChange: (value: T) => void }
    | { multiple?: false; clearable: true; value: T | null; onChange: (value: T | null) => void }
    | { multiple: true; clearable?: never; value: readonly T[]; onChange: (value: T[]) => void }
  )

// Widen inline arrays such as [0] to the option family before inferring literal unions.
export function SearchSelect(props: SearchSelectProps<number>): ReactElement
export function SearchSelect(props: SearchSelectProps<string>): ReactElement
export function SearchSelect<T extends OptionValue>(props: SearchSelectProps<T>): ReactElement
export function SearchSelect<T extends OptionValue>(props: SearchSelectProps<T>) {
  const {
    name,
    form,
    items,
    multiple,
    value,
    className,
    id,
    label,
    disabled,
    placeholder,
    closeLabel,
    'aria-invalid': invalid,
    'aria-describedby': description,
  } = props
  const options = new Map<T, ResultOption<T>>(
    items.map((item) => {
      const option = normalizeOption<T>(item)
      return [option.value, option] as const
    }),
  )
  const selected = multiple ? value : value === null ? [] : [value]
  const text = (id: T) => options.get(id)?.label ?? props.getLabel?.(id) ?? String(id)
  const summary = selected.length ? selected.map(text).join(', ') : undefined
  return (
    <>
      {name &&
        selected.map((v) => (
          <input
            type="hidden"
            name={name}
            form={form}
            key={typeof v + ':' + v}
            value={v}
            disabled={disabled}
          />
        ))}
      <Picker
        id={id}
        className={className}
        label={label}
        disabled={disabled}
        placeholder={placeholder}
        closeLabel={closeLabel}
        aria-invalid={invalid}
        aria-describedby={description}
        summary={summary}
        onOpen={() => props.onSearch?.('')}
      >
        {(close) => <Results {...props} options={options} text={text} close={close} />}
      </Picker>
    </>
  )
}

function matchLabel(label: string, query: string) {
  if (!query) return label
  const index = label.toLowerCase().indexOf(query.toLowerCase())
  if (index < 0) return label
  const end = index + query.length
  return (
    <>
      {label.slice(0, index)}
      <mark>{label.slice(index, end)}</mark>
      {label.slice(end)}
    </>
  )
}

type ResultProps<T extends OptionValue> = SearchSelectProps<T> & {
  options: Map<T, ResultOption<T>>
  text: (id: T) => string
  close: () => void
}
function Results<T extends OptionValue>({
  multiple,
  value,
  onChange,
  text,
  close,
  options,
  label,
  searchPlaceholder = 'Search…',
  emptyText = 'No results',
  onSearch,
  onCreate,
  createLabel = (query) => 'Create “' + query + '”',
  searchError,
  loading,
  loadingText = 'Loading…',
  clearable,
  clearLabel = 'Clear',
  clearSearchLabel = 'Clear search',
  doneLabel = 'Done',
}: ResultProps<T>) {
  const [query, setQuery] = useState('')
  const { contains } = Combobox.useFilter()
  function filter(id: Result<T>, query: string) {
    if (typeof id === 'object') return true
    query = query.trim()
    const option = options.get(id)
    return (
      !!option &&
      (contains(option.label, query) ||
        (!!option.description && contains(option.description, query)) ||
        !!option.keywords?.some((word) => contains(word, query)))
    )
  }
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number>()
  function search(next: string) {
    // Keep the typing surface stationary as results narrow, even above a mobile keyboard.
    if (!next) setHeight(undefined)
    else if (!query) setHeight(results.current?.offsetHeight)
    setQuery(next)
    if (next !== query) onSearch?.(next)
  }
  const content = (
    <>
      <div className={styles.search}>
        <Search />
        <Combobox.Input
          data-picker-focus=""
          ref={input}
          aria-label={label}
          placeholder={searchPlaceholder}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) event.preventBaseUIHandler()
          }}
        />
        {query && (
          <Button
            size="icon"
            variant="ghost"
            aria-label={clearSearchLabel}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              search('')
              input.current?.focus()
            }}
          >
            <X />
          </Button>
        )}
      </div>
      <div
        className={styles.results}
        ref={results}
        style={{ height: onSearch ? 'min(40dvh, 288px)' : height }}
      >
        <Combobox.Empty className={styles.empty}>
          {loading ? (
            <>
              <Spinner /> {loadingText}
            </>
          ) : (
            searchError || emptyText
          )}
        </Combobox.Empty>
        <Combobox.List className={styles.list} aria-label={label} aria-busy={loading}>
          {(id: Result<T>) => {
            if (typeof id === 'object')
              return (
                <Combobox.Item key="create" value={id} className={styles.item} data-slot="create-option">
                  <Plus />
                  <span className={styles.optionText}>{createLabel(id.create)}</span>
                </Combobox.Item>
              )
            const { icon: Icon, disabled, label, count, description, detail } = options.get(id)!
            return (
              <Combobox.Item
                key={typeof id + ':' + id}
                value={id}
                disabled={disabled}
                className={styles.item}
              >
                {Icon && <Icon />}
                <span className={styles.optionText}>
                  {matchLabel(label, query)}
                  {description && <span>{matchLabel(description, query)}</span>}
                </span>
                {detail}
                {count != null && <small>{count}</small>}
                <Combobox.ItemIndicator className={styles.indicator} keepMounted>
                  <Check />
                </Combobox.ItemIndicator>
              </Combobox.Item>
            )
          }}
        </Combobox.List>
      </div>
    </>
  )
  const candidate = query.trim()
  const creation = useMemo(() => ({ create: candidate }), [candidate])
  const items: Result<T>[] = []
  if (!loading && !searchError) {
    const normalized = candidate.toLocaleLowerCase()
    const duplicate = (label: string) => label.trim().toLocaleLowerCase() === normalized
    let canCreate = !!onCreate && !!candidate
    for (const [id, item] of options) {
      items.push(id)
      if (canCreate && duplicate(item.label)) canCreate = false
    }
    const selected = multiple ? value : value == null ? [] : [value]
    if (canCreate && !selected.some((id) => duplicate(text(id)))) items.push(creation)
  }
  const common = {
    items,
    filter: onSearch ? null : filter,
    inputValue: query,
    onInputValueChange: search,
    itemToStringLabel: (id: Result<T>) => (typeof id === 'object' ? createLabel(id.create) : text(id)),
    inline: true,
    open: true,
    autoHighlight: true,
  }
  if (multiple)
    return (
      <>
        <Combobox.Root<Result<T>, true>
          {...common}
          multiple
          value={[...value]}
          onValueChange={(next) => {
            const created = next.find((id) => typeof id === 'object')
            if (created) {
              onCreate?.(created.create)
              search('')
            } else onChange(next.filter((id): id is T => typeof id !== 'object'))
          }}
        >
          {content}
        </Combobox.Root>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => onChange([])} disabled={!value.length}>
            {clearLabel}
          </Button>
          <Button variant="primary" onClick={close}>
            {doneLabel}
            {value.length > 0 && ' (' + value.length + ')'}
          </Button>
        </div>
      </>
    )
  return (
    <Combobox.Root<Result<T>>
      {...common}
      value={value}
      onValueChange={(next) => {
        if (next !== null) {
          if (typeof next === 'object') onCreate?.(next.create)
          else onChange(next)
          close()
        }
      }}
    >
      {content}
      {clearable && (
        <div className={styles.actions}>
          <Button
            variant="ghost"
            disabled={value === null}
            onClick={() => {
              onChange(null)
              close()
            }}
          >
            {clearLabel}
          </Button>
        </div>
      )}
    </Combobox.Root>
  )
}
