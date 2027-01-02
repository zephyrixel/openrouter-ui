import { useId, type ReactNode } from 'react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Modal } from './Modal.js'
import { Progress, type ProgressProps } from './Status.js'
import styles from './operations.module.css'

export interface NavigationProgressProps extends Omit<ProgressProps, 'hideLabel' | 'value'> {
  active: boolean
  value?: number | null
  placement?: 'top' | 'inline'
}

export function NavigationProgress({
  active,
  value = null,
  placement = 'top',
  className,
  ...props
}: NavigationProgressProps) {
  if (!active) return null
  return (
    <div
      data-slot="navigation-progress"
      data-placement={placement}
      className={clsx(styles.navigation, className)}
    >
      <Progress {...props} hideLabel value={value} />
    </div>
  )
}

export interface ExportProgressDialogProps {
  open: boolean
  /** Dismissing the dialog never cancels the operation. */
  onOpenChange: (open: boolean) => void
  current: number
  total?: number | null
  title?: ReactNode
  label?: string
  detail?: ReactNode
  estimatedTime?: ReactNode
  formatCount?: (current: number, total: number | null) => string
  onCancel?: () => void
  cancelLabel?: string
  closeLabel?: string
  cancelling?: boolean
  className?: string
}

export function ExportProgressDialog({
  open,
  onOpenChange,
  current,
  total,
  title = 'Export progress',
  label = 'Records',
  detail,
  estimatedTime,
  formatCount = (done, count) => (count == null ? String(done) : done + ' / ' + count),
  onCancel,
  cancelLabel = 'Cancel export',
  closeLabel = 'Close',
  cancelling,
  className,
}: ExportProgressDialogProps) {
  const id = useId()
  const limit = total != null && Number.isFinite(total) && total > 0 ? total : null
  const done = Number.isFinite(current) ? Math.max(0, current) : 0
  const complete = limit != null && done >= limit
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      closeLabel={closeLabel}
      hideClose={complete}
      className={className}
      aria-describedby={detail != null ? id : undefined}
    >
      <div data-slot="export-progress" className={styles.export}>
        {detail != null && <div id={id}>{detail}</div>}
        <Progress
          label={label}
          value={limit == null ? null : done}
          max={limit ?? undefined}
          tone={complete ? 'success' : 'accent'}
          valueText={formatCount(done, limit)}
        />
        <div className={styles.footer}>
          <span>{!complete && estimatedTime}</span>
          {complete ? (
            <Button variant="primary" onClick={() => onOpenChange(false)}>
              {closeLabel}
            </Button>
          ) : (
            onCancel && (
              <Button loading={cancelling} onClick={onCancel}>
                {cancelLabel}
              </Button>
            )
          )}
        </div>
      </div>
    </Modal>
  )
}
