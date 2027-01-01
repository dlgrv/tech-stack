const root = typeof document === 'undefined' ? null : getComputedStyle(document.documentElement)
function metric(name: string, unit: 'px' | 'ms' | '' = 'px') {
  // Server-rendered controls never open their overlays.
  if (!root) return 0
  const raw = root.getPropertyValue(name).trim()
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) throw new Error(`Invalid UI token: ${name}`)
  return unit === 'ms' && raw.endsWith('s') && !raw.endsWith('ms') ? value * 1000 : value
}

export const uiMetrics = {
  compactLayout: metric('--layout-limit'),
  overlayOffset: metric('--overlay-offset'),
  noticeOffset: metric('--notice-offset'),
  previewBlur: metric('--preview-blur'),
  previewGlassTint: metric('--preview-glass-tint', ''),
  previewOpenDelay: metric('--preview-open-delay', 'ms'),
  previewCloseDelay: metric('--preview-close-delay', 'ms'),
  catalogShimmerDelay: metric('--catalog-shimmer-delay', 'ms'),
  catalogRevealHold: metric('--catalog-reveal-hold', 'ms'),
  noticeDuration: metric('--notice-duration', 'ms'),
}
