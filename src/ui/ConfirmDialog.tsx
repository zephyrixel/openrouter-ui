import { useId, useRef, type ReactNode } from 'react'
import { Button } from './Button.js'
import { Modal } from './Modal.js'
import styles from './confirm.module.css'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children: ReactNode
  onConfirm: () => void
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  loading?: boolean
  disabled?: boolean
}

export function ConfirmDialog({
  title,
  children,
  open,
  onOpenChange,
  onConfirm,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  loading,
  disabled,
}: ConfirmDialogProps) {
  const description = useId()
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <Modal
      title={title}
      hideClose
      className={styles.popup}
      open={open}
      initialFocus={cancel}
      role="alertdialog"
      aria-describedby={description}
      onOpenChange={(next) => {
        if (!loading) onOpenChange(next)
      }}
    >
      <div data-slot="confirm-dialog" className={styles.confirm} aria-busy={loading}>
        <div id={description}>{children}</div>
        <div className={styles.confirmActions}>
          <Button ref={cancel} disabled={loading} onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            loading={loading}
            disabled={disabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
