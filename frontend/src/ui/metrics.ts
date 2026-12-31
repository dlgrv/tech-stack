const root = getComputedStyle(document.documentElement)
function metric(name: string, unit: 'px' | 'ms' | '' = 'px') {
  const raw = root.getPropertyValue(name).trim()
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) throw new Error(`Invalid UI token: ${name}`)
  return unit === 'ms' && raw.endsWith('s') && !raw.endsWith('ms') ? value * 1000 : value
}

export const uiMetrics = {
  overlayOffset: metric('--overlay-offset'),
  noticeOffset: metric('--notice-offset'),
  previewBlur: metric('--preview-blur'),
  previewGlassTint: metric('--preview-glass-tint', ''),
  previewOpenDelay: metric('--preview-open-delay', 'ms'),
  previewCloseDelay: metric('--preview-close-delay', 'ms'),
  noticeDuration: metric('--notice-duration', 'ms'),
}
