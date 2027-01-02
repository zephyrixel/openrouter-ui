import { useState, type ReactNode } from 'react'
import { Bell, BellOff, CheckCheck } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Empty } from './Empty.js'
import { Skeleton } from './Loading.js'
import { Popover } from './Popover.js'
import styles from './popover.module.css'

export interface NotificationItem {
  id: string | number
  title: string
  detail?: ReactNode
  time?: string
  read?: boolean
  icon?: ReactNode
}

export interface NotificationCenterProps {
  items: readonly NotificationItem[]
  onSelect?: (item: NotificationItem) => void
  onMarkAllRead?: () => void
  loading?: boolean
  empty?: ReactNode
  label?: string
  closeLabel?: string
  markAllLabel?: string
  unreadLabel?: (count: number) => string
  className?: string
}

export function NotificationCenter({
  items,
  onSelect,
  onMarkAllRead,
  label = 'Notifications',
  loading,
  empty,
  closeLabel,
  markAllLabel = 'Mark all as read',
  unreadLabel = (n) => n + ' unread',
  className,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false)
  const count = items.filter((item) => !item.read).length
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      title={label}
      closeLabel={closeLabel}
      className={styles.inbox}
      trigger={
        <Button
          size="icon"
          variant="ghost"
          className={clsx(styles.bell, className)}
          aria-label={label}
          aria-description={unreadLabel(count)}
          data-slot="notification-center"
        >
          <Bell />
          {count > 0 && <span aria-hidden="true">{count > 99 ? '99+' : count}</span>}
        </Button>
      }
      footer={
        onMarkAllRead && (
          <Button variant="ghost" disabled={loading || count === 0} onClick={onMarkAllRead}>
            <CheckCheck />
            {markAllLabel}
          </Button>
        )
      }
    >
      {loading ? (
        <Skeleton lines={3} />
      ) : items.length === 0 ? (
        (empty ?? <Empty icon={<BellOff />} title="No notifications" />)
      ) : (
        <ul className={styles.feed}>
          {items.map((item) => {
            const content = (
              <>
                {item.icon}
                <span>
                  <strong>{item.title}</strong>
                  {item.detail != null && <span>{item.detail}</span>}
                  {item.time && <small>{item.time}</small>}
                </span>
                {!item.read && <i role="img" aria-label={unreadLabel(1)} />}
              </>
            )
            return (
              <li key={item.id} data-unread={!item.read || undefined}>
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      onSelect(item)
                    }}
                  >
                    {content}
                  </button>
                ) : (
                  <div>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Popover>
  )
}
