import { lazy, Suspense } from 'react'
import type { Model } from '../data/catalog'
import { Modal } from '../ui/controls'

const SearchPalette = lazy(() => import('./SearchPalette'))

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
      className="palette"
    >
      <Suspense fallback={<p className="pad muted" role="status">Loading search…</p>}>
        <SearchPalette {...props} title={title} />
      </Suspense>
    </Modal>
  )
}
