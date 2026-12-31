import { GlassToaster, type GlassToasterProps } from '../vendor/liquid-glass/glass-toast'
import { useUiLabels } from './labels'
import { uiMetrics } from './metrics'

export { toast } from '../vendor/liquid-glass/glass-toast'

export function Toaster({ labels, ...props }: GlassToasterProps) {
  const ui = useUiLabels()
  const buttonLabels = { less: ui.showLess, clear: ui.clear, close: ui.close, ...labels }
  return <GlassToaster side="bottom" align="center" offset={uiMetrics.noticeOffset} gather={false}
    aria-label={ui.notifications} pendingAnnouncement={ui.loading}
    labels={buttonLabels} {...props} />
}
