// Keep the selected tab or chapter visible without moving the page.
function reveal(item: HTMLElement, parent: HTMLElement, inset = 0) {
  const container = parent.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  const left = rect.left - container.left - parent.clientLeft
  const top = rect.top - container.top - parent.clientTop
  const margin = Math.max(0, Math.min(inset, (parent.clientWidth - rect.width) / 2))
  parent.scrollBy(
    Math.min(0, left - margin) || Math.max(0, left + rect.width + margin - parent.clientWidth),
    Math.min(0, top) || Math.max(0, top + rect.height - parent.clientHeight),
  )
}

export function revealSelection(item: HTMLElement | null) {
  const parent = item?.parentElement
  if (!item || !parent) return

  const observer = new ResizeObserver(() => reveal(item, parent))
  observer.observe(parent)
  observer.observe(item)
  return () => observer.disconnect()
}

export function positionChoice(item: HTMLButtonElement | null) {
  const parent = item?.parentElement
  if (!item || !parent) return

  // Keep the overflow hint off the selected label, including when the strip ends in a partial tab.
  const rtl = getComputedStyle(parent).direction === 'rtl'
  const updateEdges = () => {
    const start = Math.abs(parent.scrollLeft)
    const end = parent.scrollWidth - parent.clientWidth - start
    parent.toggleAttribute('data-overflow-left', (rtl ? end : start) > 1)
    parent.toggleAttribute('data-overflow-right', (rtl ? start : end) > 1)
  }
  // A sibling can change width when a font loads or a count changes.
  const observer = new ResizeObserver(() => {
    parent.style.setProperty('--oru-choice-x', item.offsetLeft + 'px')
    parent.style.setProperty('--oru-choice-width', item.offsetWidth + 'px')
    parent.style.setProperty('--oru-choice-height', item.offsetHeight + 'px')
    if (parent.scrollWidth > parent.clientWidth) reveal(item, parent, 20)
    updateEdges()
  })
  observer.observe(parent)
  for (const button of parent.children) observer.observe(button)
  parent.addEventListener('scroll', updateEdges, { passive: true })
  return () => {
    observer.disconnect()
    parent.removeEventListener('scroll', updateEdges)
  }
}
