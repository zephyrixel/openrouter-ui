import { useEffect, type ComponentProps, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Drawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import styles from './controls.module.css'

export type ModalProps = Pick<
  ComponentProps<typeof Dialog.Popup>,
  'initialFocus' | 'finalFocus' | 'id' | 'ref' | 'role' | 'aria-describedby'
> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children: ReactNode
  className?: string
  backdropClassName?: string
  hideHeader?: boolean
  hideClose?: boolean
  closeLabel?: string
  variant?: 'dialog' | 'drawer'
  drawerSide?: 'left' | 'right' | 'bottom'
  closeAt?: number
}

// Mobile keyboards can cover part of 100dvh without resizing the layout viewport.
function trackViewport(portal: HTMLElement | null) {
  const viewport = window.visualViewport
  if (!portal || !viewport) return
  const update = () => {
    portal.style.setProperty('--oru-visible-height', viewport.height + 'px')
    portal.style.setProperty('--oru-visible-top', viewport.offsetTop + 'px')
    portal.toggleAttribute('data-viewport-compact', viewport.height < 280)
  }
  update()
  viewport.addEventListener('resize', update)
  viewport.addEventListener('scroll', update)
  return () => {
    viewport.removeEventListener('resize', update)
    viewport.removeEventListener('scroll', update)
  }
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
  className,
  backdropClassName,
  hideHeader,
  hideClose,
  closeLabel = 'Close',
  variant,
  drawerSide = 'left',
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

  const drawer = variant === 'drawer'
  const direction = drawerSide === 'bottom' ? 'down' : drawerSide
  const { Root, Portal, Backdrop, Popup, Title, Close } = drawer ? Drawer : Dialog
  const popup = (
    <Popup
      data-slot={variant ?? 'dialog'}
      className={clsx(styles.modal, drawer && styles.drawer, className)}
      {...props}
    >
      <div data-slot="modal-header" className={hideHeader ? styles.srOnly : styles.modalHeader}>
        <Title>{title}</Title>
        {!hideHeader && !hideClose && (
          <Close render={<Button size="icon" variant="ghost" />} aria-label={closeLabel}>
            <X />
          </Close>
        )}
      </div>
      {children}
    </Popup>
  )
  return (
    <Root open={open} onOpenChange={onOpenChange} {...(drawer && { swipeDirection: direction })}>
      <Portal ref={trackViewport}>
        <Backdrop
          className={clsx(styles.backdrop, drawer && styles.drawerBackdrop, backdropClassName)}
        />
        {drawer ? <Drawer.Viewport className={styles.drawerViewport}>{popup}</Drawer.Viewport> : popup}
      </Portal>
    </Root>
  )
}
