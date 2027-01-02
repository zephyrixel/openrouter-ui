import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Dropdown } from './Dropdown.js'
import styles from './pagination.module.css'

export interface PaginationProps {
  /** One-based current page and total number of pages. */
  page: number
  count: number
  onChange: (page: number) => void
  pageSize?: number
  pageSizes?: readonly number[]
  onPageSizeChange?: (size: number) => void
  showJump?: boolean
  className?: string
  label?: string
  previousLabel?: string
  nextLabel?: string
  jumpLabel?: string
  sizeLabel?: string
}

// A bounded window keeps navigation cheap even for very large server-side result sets.
function pageNumbers(page: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'next', count]
  if (page >= count - 3) return [1, 'previous', count - 4, count - 3, count - 2, count - 1, count]
  return [1, 'previous', page - 1, page, page + 1, 'next', count]
}

export function Pagination({
  page,
  count,
  onChange,
  pageSize,
  pageSizes = [10, 20, 50, 100],
  onPageSizeChange,
  showJump,
  className,
  label = 'Pagination',
  previousLabel = 'Previous',
  nextLabel = 'Next',
  jumpLabel = 'Go to page',
  sizeLabel = 'Per page',
}: PaginationProps) {
  const [jump, setJump] = useState('')
  const total = Number.isSafeInteger(count) && count > 0 ? count : 1
  const current = Number.isSafeInteger(page) ? Math.min(total, Math.max(1, page)) : 1
  const sizePicker = pageSize != null && onPageSizeChange
  if (total <= 1 && !sizePicker) return null

  return (
    <nav className={clsx(styles.pagination, className)} data-slot="pagination" aria-label={label}>
      {sizePicker && (
        <div className={styles.size}>
          {sizeLabel}
          <Dropdown
            items={pageSizes.includes(pageSize) ? pageSizes : [pageSize, ...pageSizes]}
            value={pageSize}
            label={sizeLabel}
            onChange={onPageSizeChange}
          />
        </div>
      )}
      <div className={styles.controls}>
        <Button
          disabled={current === 1}
          aria-label={previousLabel}
          onClick={() => onChange(current - 1)}
        >
          <ChevronLeft />
          {previousLabel}
        </Button>
        {pageNumbers(current, total).map((n) =>
          typeof n === 'number' ? (
            <Button
              key={n}
              variant={n === current ? 'primary' : 'ghost'}
              aria-current={n === current ? 'page' : undefined}
              className={styles.number}
              onClick={() => {
                if (n !== current) onChange(n)
              }}
            >
              {n}
            </Button>
          ) : (
            <span key={n} aria-hidden="true">
              …
            </span>
          ),
        )}
        <span className={styles.total}>/ {total}</span>
        <Button
          disabled={current === total}
          aria-label={nextLabel}
          onClick={() => onChange(current + 1)}
        >
          {nextLabel}
          <ChevronRight />
        </Button>
      </div>
      {showJump && total > 1 && (
        <label className={styles.jump}>
          {jumpLabel}
          <input
            inputMode="numeric"
            value={jump}
            placeholder={String(current)}
            onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))}
            onBlur={() => setJump('')}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Escape') {
                setJump('')
                return
              }
              if (e.key !== 'Enter') return
              e.preventDefault()
              const next = Math.min(total, Math.max(1, Number(jump)))
              if (jump && next !== current) onChange(next)
              setJump('')
            }}
          />
        </label>
      )}
    </nav>
  )
}
