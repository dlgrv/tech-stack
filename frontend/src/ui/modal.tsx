import { useRef, useState, type ReactNode } from 'react'
import { createDialogController, DialogBackdrop, DialogContent } from '@ui-sdk/react/dialog'
import { useShortcut } from '@ui-sdk/react/shortcuts'
import { X } from 'lucide-react'
import { GlassDialog, GlassDialogClose } from '../vendor/liquid-glass/glass-dialog'

// Keep Liquid Glass's dialog controller and close action, but not its full-panel canvas.
export function Modal({ label, children, close }: { label: string, children: ReactNode, close: () => void }) {
  const [controller] = useState(() => createDialogController())
  const layer = useRef<HTMLDivElement>(null)
  useShortcut('meta+.', () => { controller.close() }, { layer })
  return <GlassDialog controller={controller} defaultOpen onOpenChangeComplete={open => { if (!open) close() }}>
    <DialogBackdrop data-glass-skip="" className="fixed inset-0 m-0 size-auto border-0 bg-black/16 p-0 transition-opacity duration-100 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
    <DialogContent ref={layer} data-glass-skip="" aria-label={label} className="glass-window fixed inset-0 isolate m-auto flex h-fit flex-col overflow-visible! border border-transparent text-[15px] outline-none">
      <GlassDialogClose className="close" aria-label="Close"><X /></GlassDialogClose>
      <div className="sheet" data-glass-scope="">{children}</div>
    </DialogContent>
  </GlassDialog>
}
