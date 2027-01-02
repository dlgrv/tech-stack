import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'

import { GlassTabs } from '../vendor/liquid-glass/glass-tabs'

type TabsProps<T extends string> = {
  options: readonly { value: T; label: ReactNode; icon?: ReactNode; 'aria-label'?: string }[]
  value: NoInfer<T> | null
  onValueChange: (value: NoInfer<T>) => void
  'aria-label': string
  className?: string
  responsive?: boolean
}
export function focusSelectedTab(container: HTMLElement | null) {
  container?.querySelector<HTMLElement>('.ui-tabs [role=radio][aria-checked=true]')?.focus()
}

export function Tabs<T extends string>({ className = '', responsive, ...props }: TabsProps<T>) {
  const container = useRef<HTMLDivElement>(null)
  const [stacked, setStacked] = useState(false)
  useLayoutEffect(() => {
    const root = container.current
    if (!root) return
    const sync = () => {
      const [first, second] = root.querySelectorAll<HTMLElement>('[role="radio"]')
      setStacked(Boolean(first && second && second.offsetTop >= first.offsetTop + first.offsetHeight))
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(root)
    return () => observer.disconnect()
  }, [responsive])
  const tabs = (
    <GlassTabs
      {...props}
      orientation={responsive && stacked ? 'vertical' : 'horizontal'}
      className={`ui-tabs ${className}`}
      surface="liquid"
      size="md"
    />
  )
  return responsive ? (
    <div ref={container} className="ui-tabs-wrap">
      {tabs}
    </div>
  ) : (
    tabs
  )
}
