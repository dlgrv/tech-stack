import type { ReactNode } from 'react'
import { GlassTabs } from '../vendor/liquid-glass/glass-tabs'

type TabsProps<T extends string> = {
  options: readonly { value: T, label: ReactNode, icon?: ReactNode, 'aria-label'?: string }[]
  value: NoInfer<T> | null
  onValueChange: (value: NoInfer<T>) => void
  'aria-label': string
  className?: string
}

// GlassTabs does not expose item refs. Keep its radio semantics inside the adapter.
export function focusSelectedTab(container: HTMLElement | null) {
  container?.querySelector<HTMLElement>('.ui-tabs [role=radio][aria-checked=true]')?.focus()
}

export function Tabs<T extends string>({ className = '', ...props }: TabsProps<T>) {
  return <GlassTabs {...props} className={`ui-tabs ${className}`} surface="liquid" size="md" />
}
