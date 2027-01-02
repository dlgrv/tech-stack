export function keepOverlayFocus(panel: HTMLElement | null) {
  const scroll = panel?.querySelector<HTMLElement>('.ui-popover-scroll, [data-glass-list]')
  if (!panel || !scroll) return
  const reveal = () => {
    const action = document.activeElement
    if (!action || !scroll.contains(action) || scroll.scrollHeight <= scroll.clientHeight) return
    const bounds = scroll.getBoundingClientRect()
    const box = action.getBoundingClientRect()
    const padding = Math.min(
      parseFloat(getComputedStyle(scroll).scrollPaddingBlockStart) || 0,
      Math.max(0, (bounds.height - box.height) / 2),
    )
    if (box.top < bounds.top + padding) scroll.scrollTop += box.top - bounds.top - padding
    else if (box.bottom > bounds.bottom - padding) scroll.scrollTop += box.bottom - bounds.bottom + padding
  }
  const resize = () => {
    if (!panel.contains(document.activeElement)) return
    const trigger = document.querySelector(`[aria-controls="${CSS.escape(panel.id)}"][aria-expanded="true"]`)
    if (!trigger) return
    const bounds = trigger.getBoundingClientRect()
    if (bounds.top < 0 || bounds.bottom > innerHeight) trigger.scrollIntoView({ block: 'center' })
  }
  const observer = new ResizeObserver(reveal)
  observer.observe(scroll)
  scroll.addEventListener('focusin', reveal)
  window.addEventListener('resize', resize)
  return () => {
    observer.disconnect()
    scroll.removeEventListener('focusin', reveal)
    window.removeEventListener('resize', resize)
  }
}
