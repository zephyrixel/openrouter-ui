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
