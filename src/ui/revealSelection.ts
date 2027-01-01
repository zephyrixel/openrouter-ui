// Keep a selected tab or chapter visible without scrolling the page around it.
export function revealSelection(item: HTMLElement | null) {
  const parent = item?.parentElement
  if (!item || !parent) return

  const observer = new ResizeObserver(() => {
    const container = parent.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    const left = rect.left - container.left
    const top = rect.top - container.top
    parent.scrollBy(
      Math.min(0, left) || Math.max(0, left + rect.width - parent.clientWidth),
      Math.min(0, top) || Math.max(0, top + rect.height - parent.clientHeight),
    )
  })
  observer.observe(parent)
  observer.observe(item)
  return () => observer.disconnect()
}
