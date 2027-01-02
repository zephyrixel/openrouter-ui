import { useId, useRef, useState, useEffect, type ComponentProps, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Modal } from './Modal.js'
import type { OptionIcon, OptionValue } from './options.js'
import styles from './workspace.module.css'

export interface SidebarItem<T extends OptionValue = string> {
  value: T
  label: string
  icon?: OptionIcon
  badge?: ReactNode
  href?: string
  disabled?: boolean
}

export interface SidebarNavProps<T extends OptionValue = string> {
  label: string
  groups: readonly { label?: string; items: readonly SidebarItem<T>[] }[]
  value: T
  onChange?: (value: T) => void
  className?: string
}

export function SidebarNav<T extends OptionValue>({
  label,
  groups,
  value,
  onChange,
  className,
}: SidebarNavProps<T>) {
  return (
    <nav data-slot="sidebar-nav" aria-label={label} className={clsx(styles.nav, className)}>
      {groups.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && <div className={styles.label}>{group.label}</div>}
          {group.items.map(({ value: id, label, icon: Icon, href, badge, disabled }) => {
            const inner = (
              <>
                {Icon && <Icon />}
                <span>{label}</span>
                {badge}
              </>
            )
            const active = value === id ? 'page' : undefined
            return href && !disabled ? (
              <a key={id} href={href} aria-current={active} onClick={() => onChange?.(id)}>
                {inner}
              </a>
            ) : (
              <button
                type="button"
                key={id}
                disabled={disabled || !onChange}
                aria-current={active}
                onClick={() => onChange?.(id)}
              >
                {inner}
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

export interface AppShellProps extends Omit<ComponentProps<'div'>, 'children'> {
  sidebar: ReactNode | ((close: () => void) => ReactNode)
  header: ReactNode
  actions?: ReactNode
  children: ReactNode
  navigationLabel?: string
  closeLabel?: string
  /** Collapse the sidebar below this container width, in pixels. */
  collapseAt?: number
}

export function AppShell({
  sidebar,
  header,
  actions,
  children,
  navigationLabel = 'Navigation',
  closeLabel,
  collapseAt = 768,
  className,
  ...props
}: AppShellProps) {
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < collapseAt
      setCompact(next)
      if (!next) setOpen(false)
    })
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [collapseAt])
  const navigation = typeof sidebar === 'function' ? sidebar(() => setOpen(false)) : sidebar
  return (
    <div {...props} data-slot="app-shell" className={clsx(styles.shell, className)}>
      <div ref={frame} className={styles.frame}>
        {compact ? (
          <Modal
            id={id}
            open={open}
            onOpenChange={setOpen}
            title={navigationLabel}
            finalFocus={trigger}
            closeLabel={closeLabel}
            variant="drawer"
          >
            <div className={styles.sidebar}>{navigation}</div>
          </Modal>
        ) : (
          <aside className={styles.sidebar}>{navigation}</aside>
        )}
        <div className={styles.workspace}>
          <div className={styles.header} data-slot="app-header">
            {compact && (
              <Button
                ref={trigger}
                variant="ghost"
                size="icon"
                aria-label={navigationLabel}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
              >
                <Menu />
              </Button>
            )}
            <div>{header}</div>
            {actions}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

export interface TablePageLayoutProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  toolbar?: ReactNode
  selection?: ReactNode
  footer?: ReactNode
}

export function TablePageLayout({
  title,
  description,
  actions,
  toolbar,
  selection,
  footer,
  children,
  className,
  ...props
}: TablePageLayoutProps) {
  const id = useId()
  return (
    <section
      data-slot="table-page"
      aria-labelledby={id}
      className={clsx(styles.page, className)}
      {...props}
    >
      <div className={styles.heading}>
        <div>
          <h2 id={id}>{title}</h2>
          {description != null && <div>{description}</div>}
        </div>
        {actions != null && <div className={styles.actions}>{actions}</div>}
      </div>
      {toolbar}
      {selection != null && selection !== false && (
        <div className={styles.selection} data-slot="selection-bar">
          {selection}
        </div>
      )}
      {children}
      {footer}
    </section>
  )
}
