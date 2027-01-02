import type { ComponentProps, ReactElement } from 'react'
import { Select } from '@base-ui/react/select'
import { Check, ChevronsUpDown } from 'lucide-react'
import clsx from 'clsx'
import { normalizeOption, type OptionIcon, type OptionValue, type SelectionProps } from './options.js'
import styles from './controls.module.css'

export type DropdownProps<T extends OptionValue = string> = SelectionProps<T> &
  Pick<ComponentProps<typeof Select.Root>, 'name' | 'form' | 'inputRef' | 'required' | 'readOnly'> &
  Pick<
    ComponentProps<typeof Select.Trigger>,
    'id' | 'ref' | 'autoFocus' | 'aria-describedby' | 'aria-invalid'
  > & {
    icon?: OptionIcon
  }

export function Dropdown<T extends string>(props: DropdownProps<T>): ReactElement
export function Dropdown<T extends OptionValue>(props: DropdownProps<T>): ReactElement
export function Dropdown<T extends OptionValue>({
  items,
  value,
  onChange,
  label,
  icon: Icon,
  className,
  id,
  ref,
  autoFocus,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: DropdownProps<T>) {
  const options = items.map(normalizeOption<T>)
  const selected = options.find((option) => option.value === value)
  return (
    <Select.Root<T>
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
      {...props}
    >
      <Select.Trigger
        data-slot="select"
        ref={ref}
        id={id}
        autoFocus={autoFocus}
        aria-label={label}
        aria-description={selected?.label ?? String(value)}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        className={clsx(styles.selectTrigger, className)}
      >
        {Icon && <Icon />}
        <Select.Value />
        <ChevronsUpDown />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className={styles.float}
        >
          <Select.Popup className={styles.selectMenu}>
            {options.map(({ value: id, label: name, disabled, icon: OptionIcon, count }) => (
              <Select.Item
                key={`${typeof id}:${id}`}
                value={id}
                label={name}
                disabled={disabled}
                className={styles.selectItem}
              >
                {OptionIcon && <OptionIcon />}
                <Select.ItemText>{name}</Select.ItemText>
                {count != null && <small>{count}</small>}
                <Select.ItemIndicator keepMounted className={styles.indicator}>
                  <Check />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
