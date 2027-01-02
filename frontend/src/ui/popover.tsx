import { PopoverClose as Close, PopoverContent as Content } from '@ui-sdk/react/popover'
import type { ComponentProps } from 'react'

import { GlassButton } from '../vendor/liquid-glass/glass-button'
import { GlassCard } from '../vendor/liquid-glass/glass-card'
import { uiMetrics } from './metrics'
import { keepOverlayFocus } from './overlay-focus'

export {
  GlassPopoverDescription as PopoverDescription,
  GlassPopoverTitle as PopoverTitle,
} from '../vendor/liquid-glass/glass-popover'
export { Popover, PopoverTrigger as PopoverButton } from '@ui-sdk/react/popover'

export function PopoverClose(props: Omit<ComponentProps<typeof Close>, 'render' | 'className'>) {
  return (
    <GlassButton asChild surface="liquid">
      <Close {...props} />
    </GlassButton>
  )
}

export function PopoverContent({
  children,
  className = '',
  ...props
}: Omit<ComponentProps<typeof Content>, 'render' | 'className' | 'ref'> & { className?: string }) {
  return (
    <Content
      ref={keepOverlayFocus}
      sideOffset={uiMetrics.overlayOffset}
      data-glass-skip=""
      render={
        <GlassCard
          surface="liquid"
          tint={uiMetrics.previewGlassTint}
          blur={uiMetrics.previewBlur}
          className={`glass-popover ${className}`}
        />
      }
      {...props}
    >
      {state => (
        <div className="ui-popover-scroll">
          <div className="ui-popover-body">{typeof children === 'function' ? children(state) : children}</div>
        </div>
      )}
    </Content>
  )
}
