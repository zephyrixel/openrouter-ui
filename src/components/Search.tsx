import { Loading } from './Loading'
import clsx from 'clsx'
import shell from '../styles/shell.module.css'
import { lazy, Suspense } from 'react'
import type { Model } from '../data/catalog'
import { Modal } from '../ui'

const SearchPalette = lazy(() => import('./SearchPalette'))

// Mobile keyboards can cover part of 100dvh without resizing the layout viewport.
function trackViewport(dialog: HTMLElement | null) {
  const viewport = window.visualViewport
  if (!dialog || !viewport) return
  const update = () => {
    dialog.style.setProperty('--oru-visible-height', viewport.height + 'px')
    dialog.style.setProperty('--oru-visible-top', viewport.offsetTop + 'px')
    // Make room for the input, filters and a full result above a landscape keyboard.
    dialog.toggleAttribute('data-compact', viewport.height < 280)
  }
  update()
  viewport.addEventListener('resize', update)
  viewport.addEventListener('scroll', update)
  return () => {
    viewport.removeEventListener('resize', update)
    viewport.removeEventListener('scroll', update)
  }
}

export interface SearchProps {
  onClose: () => void
  onPick?: (model: Model) => void
  exclude?: string[]
  title?: string
}

export function SearchDialog({ open, title = 'Select a model', ...props }: SearchProps & { open: boolean }) {
  return (
    <Modal
      open={open}
      onOpenChange={visible => { if (!visible) props.onClose() }}
      title={props.onPick ? title : 'Search'}
      hideHeader
      ref={trackViewport}
      backdropClassName={props.onPick ? undefined : shell.searchBackdrop}
      className={clsx(shell.palette, props.onPick ? shell.modelPicker : shell.globalSearch)}
    >
      <Suspense fallback={<Loading search />}>
        <SearchPalette {...props} title={title} />
      </Suspense>
    </Modal>
  )
}
