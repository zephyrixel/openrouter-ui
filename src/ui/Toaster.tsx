import { Toast } from '@base-ui/react/toast'
import { CircleCheck, CircleAlert, Info, TriangleAlert, X } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Spinner } from './Loading.js'
import styles from './toaster.module.css'

export const toast = Toast.createToastManager()

export interface ToasterProps {
  timeout?: number
  limit?: number
  label?: string
  closeLabel?: string
  className?: string
}

function Notifications({
  label = 'Notifications',
  closeLabel = 'Dismiss notification',
  className,
}: ToasterProps) {
  const { toasts } = Toast.useToastManager()
  return (
    <Toast.Portal>
      <Toast.Viewport aria-label={label} className={clsx(styles.viewport, className)}>
        {toasts.map((item) => (
          <Toast.Root
            key={item.id}
            toast={item}
            swipeDirection={['left', 'right', 'down']}
            data-slot="toast"
            className={styles.toast}
          >
            <Toast.Content className={styles.content}>
              {item.type === 'success' ? (
                <CircleCheck />
              ) : item.type === 'warning' ? (
                <TriangleAlert />
              ) : item.type === 'error' ? (
                <CircleAlert />
              ) : item.type === 'loading' ? (
                <Spinner />
              ) : (
                <Info />
              )}
              <div>
                <Toast.Title className={styles.title} />
                <Toast.Description className={styles.description} />
              </div>
              {item.actionProps && <Toast.Action render={<Button variant="text" />} />}
              {/* Notifications are always fully visible here, even before hover. */}
              <Toast.Close
                aria-hidden={false}
                aria-label={closeLabel}
                render={<Button variant="ghost" size="icon" />}
              >
                <X />
              </Toast.Close>
            </Toast.Content>
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

export function Toaster({ limit = 3, timeout = 4000, ...props }: ToasterProps) {
  return (
    <Toast.Provider toastManager={toast} limit={limit} timeout={timeout}>
      <Notifications {...props} />
    </Toast.Provider>
  )
}
