import { useEffect, type ComponentProps, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import styles from './controls.module.css'

export type ModalProps = Pick<
  ComponentProps<typeof Dialog.Popup>,
  'initialFocus' | 'finalFocus' | 'id' | 'ref'
> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children: ReactNode
  className?: string
  hideHeader?: boolean
  closeLabel?: string
  variant?: 'dialog' | 'drawer'
  closeAt?: number
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
  className,
  hideHeader,
  closeLabel = 'Close',
  variant,
  closeAt,
  ...props
}: ModalProps) {
  // Release the focus trap when permanent navigation takes over.
  useEffect(() => {
    if (!open || !closeAt) return
    const wide = window.matchMedia('(min-width: ' + closeAt + 'px)')
    function closeOnResize() {
      if (wide.matches) onOpenChange(false)
    }
    closeOnResize()
    wide.addEventListener('change', closeOnResize)
    return () => wide.removeEventListener('change', closeOnResize)
  }, [open, closeAt, onOpenChange])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup
          data-slot={variant ?? 'dialog'}
          className={clsx(styles.modal, variant === 'drawer' && styles.drawer, className)}
          {...props}
        >
          <div className={hideHeader ? styles.srOnly : styles.modalHeader}>
            <Dialog.Title>{title}</Dialog.Title>
            {!hideHeader && (
              <Dialog.Close render={<Button size="icon" variant="ghost" />} aria-label={closeLabel}>
                <X />
              </Dialog.Close>
            )}
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
