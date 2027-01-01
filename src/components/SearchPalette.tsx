import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import shell from '../styles/shell.module.css'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { CornerDownLeft, FileText, Search, X } from 'lucide-react'
import { searchResults, type Hit } from '../data/search'
import { Button, Empty } from '../ui'
import { Brand } from './Brand'
import type { SearchProps } from './Search'

export default function SearchPalette({ onClose, onPick, exclude = [], title }: SearchProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const picker = !!onPick
  const hits = searchResults(query, picker, exclude)

  function choose(hit: Hit) {
    if (onPick && hit.model) onPick(hit.model)
    else navigate(hit.to)
    onClose()
  }

  return (
    <>
      <Autocomplete.Root
        inline
        open
        mode="none"
        autoHighlight="always"
        keepHighlight
        items={hits}
        itemToStringValue={(hit) => hit.label}
        value={query}
        onValueChange={setQuery}
      >
        <div className={shell.paletteInput}>
          <Search />
          <Autocomplete.Input
            autoFocus
            aria-label={picker ? title : 'Global search'}
            placeholder={picker ? title + '...' : 'Search OpenRouter...'}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) event.preventBaseUIHandler()
            }}
          />
          <Button aria-label="Close search" variant="ghost" size="icon" onClick={onClose}>
            <kbd className={layout.desktop}>esc</kbd>
            <X className={layout.mobile} />
          </Button>
        </div>
        <Autocomplete.List className={shell.suggestions} aria-label="Results">
          {(hit: Hit) => (
            <Autocomplete.Item key={hit.to} value={hit} onClick={() => choose(hit)}>
              {hit.brand ? <Brand name={hit.brand} size={22} /> : <FileText />}
              <span className={clsx(layout.truncate, layout.grow)}>{hit.label}</span>
              <small>{hit.kind}</small>
              <CornerDownLeft className={shell.selectHit} />
            </Autocomplete.Item>
          )}
        </Autocomplete.List>
        <Autocomplete.Empty className={shell.searchEmpty}>
          {!query.trim() && !picker ? (
            <p>Search models, authors, providers, apps, categories, collections, and pages.</p>
          ) : (
            <Empty title="No results found">
              <p>Try a different search.</p>
            </Empty>
          )}
        </Autocomplete.Empty>
      </Autocomplete.Root>
      <div className={clsx(shell.paletteFooter, layout.spread)}>
        <div className={clsx(layout.row, layout.g12)}>
          <span className={clsx(layout.row, layout.g4)}><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span className={clsx(layout.row, layout.g4)}><kbd>↵</kbd> Select</span>
        </div>
        <span className={clsx(layout.row, layout.g4)}>
          <kbd>⌘</kbd>
          <kbd>K</kbd>
        </span>
      </div>
    </>
  )
}
