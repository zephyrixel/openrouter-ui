import { Loading } from './Loading'
import clsx from 'clsx'
import shell from '../styles/shell.module.css'
import { lazy, Suspense } from 'react'
import type { Model } from '../data/catalog'
import { Modal } from '../ui'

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
      variant={props.onPick ? 'drawer' : 'dialog'}
      drawerSide="bottom"
      backdropClassName={props.onPick ? undefined : shell.searchBackdrop}
      className={clsx(shell.palette, props.onPick ? shell.modelPicker : shell.globalSearch)}
    >
      <Suspense fallback={<Loading search />}>
        <SearchPalette {...props} title={title} />
      </Suspense>
    </Modal>
  )
}
