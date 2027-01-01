import { useId, useRef, useState } from 'react'
import { ListboxPreview as Listbox } from '@base-ui/react/listbox'
import { Check, ChevronsUpDown, type LucideIcon } from 'lucide-react'
import clsx from 'clsx'
import { Button, Modal } from '../ui'
import { revealSelection } from '../ui/revealSelection'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'

interface ChapterPickerProps {
  items: { label: string; icon: LucideIcon; value: string }[]
  value: string
  onChange: (value: string) => void
}

export function ChapterPicker({ items, value, onChange }: ChapterPickerProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const current = items.find(item => item.value === value) ?? items[0]

  return (
    <>
      <Button
        ref={trigger}
        role="combobox"
        aria-label="On this page"
        aria-description={current.label}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? id : undefined}
        className={clsx(layout.mobile, pages.chapterPicker)}
        onClick={() => setOpen(true)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <current.icon />
        <span className={layout.truncate}>{current.label}</span>
        <ChevronsUpDown />
      </Button>
      <Modal
        id={id}
        open={open}
        onOpenChange={setOpen}
        variant="drawer"
        drawerSide="bottom"
        closeAt={768}
        title="On this page"
        initialFocus={() => document.getElementById(id)?.querySelector<HTMLElement>('[aria-selected=true]') ?? true}
        finalFocus={trigger}
        className={pages.chapterSheet}
      >
        <Listbox.Root value={current.value}>
          <Listbox.List className={pages.chapterList} aria-label="Page sections">
            {items.map(({ label, icon: Icon, value: chapter }) => (
              <Listbox.Item
                key={chapter}
                value={chapter}
                ref={current.value === chapter ? revealSelection : undefined}
                onClick={() => {
                  setOpen(false)
                  onChange(chapter)
                }}
              >
                <Icon />
                {label}
                <Listbox.ItemIndicator><Check /></Listbox.ItemIndicator>
              </Listbox.Item>
            ))}
          </Listbox.List>
        </Listbox.Root>
      </Modal>
    </>
  )
}
