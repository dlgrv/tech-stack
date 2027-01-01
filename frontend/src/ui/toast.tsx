import type { ReactNode } from 'react'
import { GlassToaster, toast as queue } from '../vendor/liquid-glass/glass-toast'
import { useUiLabels } from './labels'
import { uiMetrics } from './metrics'

type NoticeOptions = { id: string, scope: string }

export const toast = {
  success(message: ReactNode, { id, scope }: NoticeOptions) {
    queue.success(message, { id, data: scope, duration: uiMetrics.noticeDuration })
  },
  error(message: ReactNode, { id, scope }: NoticeOptions) {
    queue.error(message, { id, data: scope })
  },
  dismiss({ id, scope }: NoticeOptions) {
    // A newer message may have reused this slot under another scope.
    if (queue.toasts().some(item => item.id === id && item.data === scope)) queue.dismiss(id)
  },
}

export function Toaster({ className }: { className?: string }) {
  const ui = useUiLabels()
  // The build-time glass-toast patch adds the localized close label.
  const labels = { less: ui.showLess, clear: ui.clear, close: ui.close }
  return <GlassToaster side="bottom" align="center" offset={uiMetrics.noticeOffset} gather={false}
    aria-label={ui.notifications} pendingAnnouncement={ui.loading} className={className} labels={labels} />
}
