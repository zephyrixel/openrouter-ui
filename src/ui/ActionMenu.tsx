import { Fragment, type ReactElement } from 'react'
import { Menu } from '@base-ui/react/menu'
import { Ellipsis } from 'lucide-react'
import clsx from 'clsx'
import type { OptionIcon } from './options.js'
import { Button } from './Button.js'
import styles from './controls.module.css'

export interface MenuAction {
  label: string
  icon?: OptionIcon
  onSelect?: () => void
  render?: ReactElement
  disabled?: boolean
  destructive?: boolean
  separatorBefore?: boolean
}

export interface ActionMenuProps {
  label: string
  items: readonly MenuAction[]
  trigger?: ReactElement
  disabled?: boolean
  align?: 'start' | 'center' | 'end'
  className?: string
}

export function ActionMenu({
  label,
  items,
  trigger,
  disabled,
  align = 'end',
  className,
}: ActionMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        disabled={disabled}
        aria-label={label}
        render={
          trigger ?? (
            <Button variant="ghost" size="icon">
              <Ellipsis />
            </Button>
          )
        }
      />
      <Menu.Portal>
        <Menu.Positioner align={align} sideOffset={6} className={styles.float}>
          <Menu.Popup
            data-slot="action-menu"
            className={clsx(styles.menuPopup, styles.actionMenu, className)}
          >
            {items.map(
              ({ icon: Icon, label, disabled, destructive, render, onSelect, separatorBefore }) => (
                <Fragment key={label}>
                  {separatorBefore && <Menu.Separator className={styles.separator} />}
                  <Menu.Item
                    className={styles.menuLink}
                    disabled={disabled}
                    render={render}
                    onClick={onSelect}
                    data-destructive={destructive || undefined}
                  >
                    {Icon && <Icon />}
                    {label}
                  </Menu.Item>
                </Fragment>
              ),
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
