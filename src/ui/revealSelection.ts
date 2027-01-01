// Keep the selected tab or chapter visible without moving the page.
function reveal(item: HTMLElement, parent: HTMLElement) {
  const container = parent.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  const left = rect.left - container.left - parent.clientLeft
  const top = rect.top - container.top - parent.clientTop
  parent.scrollBy(
    Math.min(0, left) || Math.max(0, left + rect.width - parent.clientWidth),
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

  // A sibling can change width when a font loads or a count changes.
  const observer = new ResizeObserver(() => {
    parent.style.setProperty('--oru-choice-x', item.offsetLeft + 'px')
    parent.style.setProperty('--oru-choice-width', item.offsetWidth + 'px')
    parent.style.setProperty('--oru-choice-height', item.offsetHeight + 'px')
    if (parent.scrollWidth > parent.clientWidth) reveal(item, parent)
  })
  observer.observe(parent)
  for (const button of parent.children) observer.observe(button)
  return () => observer.disconnect()
}
