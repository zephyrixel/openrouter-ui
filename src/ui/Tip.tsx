import { Popover } from '@base-ui/react/popover'
import { Info } from 'lucide-react'
import clsx from 'clsx'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Tooltip } from '@base-ui/react/tooltip'
import styles from './controls.module.css'

export type TipProps = Pick<
  ComponentProps<typeof Tooltip.Positioner>,
  'align' | 'side' | 'sideOffset'
> & {
  children: ReactElement
  label: ReactNode
  delay?: number
  disabled?: boolean
}

export function Tip({ children, label, delay, disabled, sideOffset = 6, ...position }: TipProps) {
  return (
    <Tooltip.Root disabled={disabled}>
      <Tooltip.Trigger render={children} delay={delay} />
      <Tooltip.Portal>
        <Tooltip.Positioner className={styles.float} sideOffset={sideOffset} {...position}>
          <Tooltip.Popup role="tooltip" className={styles.tip}>
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export interface HelpTipProps extends Pick<
  ComponentProps<typeof Popover.Positioner>,
  'align' | 'side' | 'sideOffset'
> {
  label: string
  children: ReactNode
  className?: string
  delay?: number
}

// A labelled button keeps supplementary help reachable on touch and by keyboard.
export function HelpTip({
  label,
  children,
  className,
  delay = 240,
  sideOffset = 6,
  ...position
}: HelpTipProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        data-slot="help-tip"
        type="button"
        aria-label={label}
        className={clsx(styles.help, className)}
        openOnHover
        delay={delay}
        closeDelay={120}
      >
        <Info aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className={styles.float}
          sideOffset={sideOffset}
          collisionPadding={10}
          {...position}
        >
          <Popover.Popup aria-label={label} className={clsx(styles.tip, styles.helpContent)}>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
