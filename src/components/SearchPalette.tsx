import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { ArrowRight, CornerDownLeft, FileText, Search, X } from 'lucide-react'
import { searchResults, type Hit } from '../data/search'
import { Button, Empty } from '../ui/controls'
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
        <div className="palette-input">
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
            <X />
          </Button>
        </div>
        <Autocomplete.List className="suggestions" aria-label="Results">
          {(hit: Hit) => (
            <Autocomplete.Item key={hit.to} value={hit} onClick={() => choose(hit)}>
              {hit.brand ? <Brand name={hit.brand} size={22} /> : <FileText />}
              <span className="truncate grow">{hit.label}</span>
              <small>{hit.kind}</small>
              <CornerDownLeft className="select-hit" />
            </Autocomplete.Item>
          )}
        </Autocomplete.List>
        <Autocomplete.Empty className="search-empty">
          {!query.trim() && !picker ? (
            <p>Search models, authors, providers, apps, categories, collections, and pages.</p>
          ) : (
            <Empty title="No results found">
              <p>Try a different search.</p>
            </Empty>
          )}
        </Autocomplete.Empty>
      </Autocomplete.Root>
      <div className="palette-footer spread">
        <div className="row">
          <kbd>↑</kbd>
          <kbd>↓</kbd> Navigate <kbd>↵</kbd> Select
        </div>
        <span className="row g4">
          <kbd>⌘</kbd>
          <kbd>K</kbd>
          <ArrowRight /> Search
        </span>
      </div>
    </>
  )
}
