import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import shell from '../styles/shell.module.css'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { CircleX, CornerDownLeft, FileText, Search, X } from 'lucide-react'
import { searchResults, type Hit, type ModelFilters } from '../data/search'
import { modalities } from '../data/catalog'
import { Button, Dropdown, Empty } from '../ui'
import { Brand } from './Brand'
import type { SearchProps } from './Search'

const emptyFilters: ModelFilters = { input: '', output: '', free: false }
const pageSize = 60
const noExclusions: string[] = []

export default function SearchPalette({ onClose, onPick, exclude = noExclusions, title }: SearchProps) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const [limit, setLimit] = useState(pageSize)
  const list = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const picker = !!onPick
  const hits = useMemo(
    () => searchResults(query, picker ? filters : undefined, exclude),
    [query, picker, filters, exclude],
  )
  const visible = useMemo(() => hits.slice(0, limit), [hits, limit])

  function resetList() {
    setLimit(pageSize)
    list.current?.scrollTo(0, 0)
  }

  function filter(next: Partial<ModelFilters>) {
    resetList()
    setFilters({ ...filters, ...next })
  }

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
        items={visible}
        itemToStringValue={(hit) => hit.label}
        value={query}
        onValueChange={value => {
          resetList()
          setQuery(value)
        }}
      >
        <div className={shell.paletteInput}>
          <Search />
          <Autocomplete.Input
            autoFocus
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            aria-label={picker ? title : 'Global search'}
            placeholder={picker ? title + '...' : 'Search OpenRouter...'}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) event.preventBaseUIHandler()
            }}
          />
          {picker && (
            <small role="status" className={shell.pickerCount}>
              {hits.length} {hits.length === 1 ? 'model' : 'models'}
            </small>
          )}
          <Autocomplete.Clear
            render={<Button variant="ghost" size="icon" />}
            aria-label="Clear search"
          >
            <CircleX />
          </Autocomplete.Clear>
          <Button aria-label="Close search" variant="ghost" size="icon" onClick={onClose}>
            <kbd className={layout.desktop}>esc</kbd>
            <X className={layout.mobile} />
          </Button>
        </div>
        {picker && (
          <div role="group" aria-label="Model filters" className={shell.pickerFilters}>
            <Dropdown
              label="Input modality"
              className={filters.input ? shell.activeFilter : undefined}
              items={[{ label: 'Input', value: '' }, 'Text', 'Image', 'File', 'Audio', 'Video']}
              value={filters.input}
              onChange={input => filter({ input })}
            />
            <Dropdown
              label="Output modality"
              className={filters.output ? shell.activeFilter : undefined}
              items={[{ label: 'Output', value: '' }, ...modalities]}
              value={filters.output}
              onChange={output => filter({ output })}
            />
            <Button aria-pressed={filters.free} onClick={() => filter({ free: !filters.free })}>
              Free
            </Button>
          </div>
        )}
        <Autocomplete.List
          ref={list}
          className={shell.suggestions}
          aria-label="Results"
          onScroll={({ currentTarget }) => {
            if (hits.length > limit && currentTarget.scrollTop + currentTarget.clientHeight >= currentTarget.scrollHeight - 100) {
              setLimit(limit + pageSize)
            }
          }}
        >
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
              {picker && (filters.free || filters.input || filters.output) ? (
                <Button onClick={() => filter(emptyFilters)}>Clear filters</Button>
              ) : <p>Try a different search.</p>}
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
