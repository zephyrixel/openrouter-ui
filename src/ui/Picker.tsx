import { useId, useRef, useState, type ReactNode, type ComponentProps } from 'react'
import { Popover } from '@base-ui/react/popover'
import { useMediaQuery } from '@base-ui/react/unstable-use-media-query'
import { ChevronsUpDown } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Modal } from './Modal.js'
import styles from './picker.module.css'

export interface PickerProps extends Pick<
  ComponentProps<'button'>,
  'id' | 'className' | 'disabled' | 'aria-invalid' | 'aria-describedby'
> {
  label: string
  placeholder?: string
  closeLabel?: string
}

interface PanelProps extends PickerProps {
  onOpen?: () => void
  summary?: string
  leading?: ReactNode
  children: (close: () => void, mobile: boolean) => ReactNode
}

// Both presentations own the same selection session. Closing unmounts pending edits.
export function Picker({
  label,
  summary,
  onOpen,
  leading,
  placeholder,
  closeLabel,
  children,
  className,
  ...props
}: PanelProps) {
  const mobile = useMediaQuery('(max-width: 767px)', {})
  const [open, updateOpen] = useState(false)
  function setOpen(next: boolean) {
    if (next && !open) onOpen?.()
    updateOpen(next)
  }
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)
  const focus = () =>
    document.getElementById(id)?.querySelector<HTMLElement>('[data-picker-focus]') ?? true
  const button = (
    <Button
      {...props}
      ref={trigger}
      className={clsx(styles.trigger, className)}
      data-slot="picker"
      aria-label={label}
      aria-description={summary ?? placeholder}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-controls={open ? id : undefined}
      onClick={mobile ? () => setOpen(true) : undefined}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' && !open) {
          event.preventDefault()
          setOpen(true)
        }
      }}
    >
      {leading}
      <span data-placeholder={summary == null || undefined}>{summary ?? placeholder ?? label}</span>
      <ChevronsUpDown />
    </Button>
  )
  if (mobile)
    return (
      <>
        {button}
        <Modal
          variant="drawer"
          drawerSide="bottom"
          id={id}
          className={styles.sheet}
          open={open}
          onOpenChange={setOpen}
          title={label}
          closeLabel={closeLabel}
          initialFocus={focus}
          finalFocus={trigger}
        >
          {children(close, true)}
        </Modal>
      </>
    )
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger render={button} />
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className={styles.positioner}
        >
          <Popover.Popup id={id} aria-label={label} className={styles.panel} initialFocus={focus}>
            {children(close, false)}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
