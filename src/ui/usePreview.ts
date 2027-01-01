import { useState } from 'react'

// Keep the last selection mounted while the dialog plays its exit transition.
export function usePreview<T>() {
  const [selection, setSelection] = useState<T | null>(null)
  const [open, setOpen] = useState(false)

  function show(item: T) {
    setSelection(() => item)
    setOpen(true)
  }

  return { selection, show, dialog: { open, onOpenChange: setOpen } }
}
