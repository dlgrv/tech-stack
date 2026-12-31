import { PopoverContent as Content } from '@ui-sdk/react/popover'
import type { ComponentProps } from 'react'
import { GlassCard } from '../vendor/liquid-glass/glass-card'

// One glass surface per open preview, never one canvas per technology icon.
export { Popover, PopoverTrigger as PopoverButton } from '@ui-sdk/react/popover'
export {
  GlassPopoverTitle as PopoverTitle, GlassPopoverDescription as PopoverDescription,
  GlassPopoverClose as PopoverClose,
} from '../vendor/liquid-glass/glass-popover'

export function PopoverContent({ children, className = '', ...props }: Omit<ComponentProps<typeof Content>, 'render' | 'className'> & { className?: string }) {
  return <Content data-glass-skip="" render={<GlassCard surface="liquid" tint={0.72} blur={14} className={`glass-popover ${className}`} />} {...props}>
    {children}
  </Content>
}
