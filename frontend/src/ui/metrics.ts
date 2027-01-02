const millisecondsPerSecond = 1000

export function readUiMetrics(root: Pick<CSSStyleDeclaration, 'getPropertyValue'> | null) {
  function metric(name: string, unit: 'px' | 'ms' | '' = 'px') {
    if (!root) return 0
    const raw = root.getPropertyValue(name).trim().toLowerCase()
    const [, amount, suffix = ''] = /^([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?)(px|ms|s)?$/.exec(raw) ?? []
    const seconds = unit === 'ms' && suffix === 's'
    const value = Number(amount) * (seconds ? millisecondsPerSecond : 1)
    if (!Number.isFinite(value) || (!seconds && suffix !== unit) || (unit === 'ms' && value < 0))
      throw new Error(`Invalid UI token: ${name} = ${raw}`)
    return value
  }

  return {
    compactLayout: metric('--layout-limit'),
    overlayOffset: metric('--overlay-offset'),
    noticeOffset: metric('--notice-offset'),
    previewBlur: metric('--preview-blur'),
    previewGlassTint: metric('--preview-glass-tint', ''),
    previewOpenDelay: metric('--preview-open-delay', 'ms'),
    previewCloseDelay: metric('--preview-close-delay', 'ms'),
    catalogShimmerDelay: metric('--catalog-shimmer-delay', 'ms'),
    catalogRevealHold:
      Math.max(
        metric('--catalog-placeholder-duration', 'ms'),
        metric('--catalog-content-duration', 'ms'),
        metric('--catalog-logo-duration', 'ms'),
      ) + metric('--catalog-reveal-buffer', 'ms'),
    noticeDuration: metric('--notice-duration', 'ms'),
  }
}

export const uiMetrics = readUiMetrics(
  typeof document === 'undefined' ? null : getComputedStyle(document.documentElement),
)
