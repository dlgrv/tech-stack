import { createDialogController, DialogBackdrop, DialogContent } from '@ui-sdk/react/dialog'
import { useShortcut } from '@ui-sdk/react/shortcuts'
import { X } from 'lucide-react'
import { createContext, type ReactNode, type RefObject, useContext, useRef, useState } from 'react'

import { GlassDialog, GlassDialogClose } from '../vendor/liquid-glass/glass-dialog'
import { useUiLabels } from './labels'

const ModalScroll = createContext<RefObject<HTMLDivElement | null> | null>(null)

export function useModalScrollRef() {
  return useContext(ModalScroll)
}

export function Modal({
  label,
  children,
  close,
  readingLabel,
  finalFocus,
}: {
  label: string
  children: ReactNode
  close: () => void
  readingLabel?: string
  finalFocus?: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const labels = useUiLabels()
  const [controller] = useState(() => createDialogController())
  const layer = useRef<HTMLDivElement>(null)
  useShortcut(
    'meta+.',
    () => {
      controller.close()
    },
    { layer },
  )
  return (
    <GlassDialog
      controller={controller}
      defaultOpen
      onOpenChangeComplete={open => {
        if (!open) close()
      }}
    >
      <DialogBackdrop
        data-glass-skip=""
        className="fixed inset-0 m-0 size-auto border-0 p-0 glass-backdrop transition-opacity duration-[var(--dialog-fade)] ease-out data-[closed]:opacity-0 data-[starting-style]:opacity-0"
      />
      <DialogContent
        ref={layer}
        finalFocus={finalFocus}
        initialFocus={readingLabel ? () => scrollRef.current : 'auto'}
        data-glass-skip=""
        aria-label={label}
        className="glass-window fixed inset-0 isolate m-auto flex h-fit flex-col overflow-visible! border border-transparent outline-none"
      >
        <GlassDialogClose className="close" aria-label={labels.close}>
          <X />
        </GlassDialogClose>
        <div
          className="sheet"
          data-glass-scope=""
          ref={scrollRef}
          onFocus={({ currentTarget, target }) => {
            if (target !== currentTarget && currentTarget.contains(target) && target.matches(':focus-visible')) {
              target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            }
          }}
          role={readingLabel ? 'region' : undefined}
          aria-label={readingLabel}
          tabIndex={readingLabel ? 0 : undefined}
        >
          <ModalScroll value={scrollRef}>{children}</ModalScroll>
        </div>
      </DialogContent>
    </GlassDialog>
  )
}
