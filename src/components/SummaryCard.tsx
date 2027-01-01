import type { ReactNode } from 'react'
import { Link } from 'react-router'
import clsx from 'clsx'
import layout from '../styles/layout.module.css'

type SummaryCardProps = {
  className?: string
  title: ReactNode
  leading?: ReactNode
  trailing?: ReactNode
  description?: string
  children?: ReactNode
} & ({ to: string } | { onPreview: () => void })

export function SummaryCard(props: SummaryCardProps) {
  const { title, leading, trailing, description, children } = props
  const className = clsx(layout.panel, layout.panelLink, layout.pad, layout.stack, layout.summaryCard, props.className)
  const content = (
    <>
      <span className={layout.row}>
        {leading}
        <span className={layout.grow}>{title}</span>
        {trailing}
      </span>
      {description && <span data-slot="card-description" className={clsx(layout.description, layout.muted)}>{description}</span>}
      {children}
    </>
  )

  return 'to' in props ? (
    <Link className={className} to={props.to}>{content}</Link>
  ) : (
    <button type="button" className={className} aria-haspopup="dialog" onClick={props.onPreview}>
      {content}
    </button>
  )
}
