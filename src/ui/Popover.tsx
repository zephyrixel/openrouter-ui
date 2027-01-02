import type { ReactElement, ReactNode } from 'react'
import { Popover as Base } from '@base-ui/react/popover'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import styles from './popover.module.css'

export interface PopoverProps {
  title: ReactNode
  trigger: ReactElement
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  closeLabel?: string
  footer?: ReactNode
  className?: string
}

export function Popover({
  title,
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  align = 'end',
  side = 'bottom',
  closeLabel = 'Close',
  footer,
  className,
}: PopoverProps) {
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={12}
          className={styles.positioner}
        >
          <Base.Popup data-slot="popover" className={clsx(styles.panel, className)}>
            <div className={styles.header}>
              <Base.Title>{title}</Base.Title>
              <Base.Close aria-label={closeLabel} render={<Button variant="ghost" size="icon" />}>
                <X />
              </Base.Close>
            </div>
            <div data-slot="popover-body" className={styles.body}>
              {children}
            </div>
            {footer != null && <div className={styles.footer}>{footer}</div>}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
