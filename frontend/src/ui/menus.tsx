import { Check, ChevronDown } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '../vendor/liquid-glass/glass-dropdown-menu'
import { StableLabel, useUiLabels } from './labels'
import { uiMetrics } from './metrics'
import { keepOverlayFocus } from './overlay-focus'

type Choice<T extends string> = { value: T; label: string; icon?: ReactElement; lang?: string }
type ChoiceMenuProps<T extends string> = {
  label: string
  value: NoInfer<T>
  onChange: (value: NoInfer<T>) => void
  className?: string
} & (
  | { compactIcon: ReactElement; options: readonly Choice<T>[] }
  | { compactIcon?: never; options: readonly (Choice<T> & { icon: ReactElement })[] }
)

export function ChoiceMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
  compactIcon,
}: ChoiceMenuProps<T>) {
  const selected = options.find(option => option.value === value) ?? options[0]
  if (!selected) return null
  return (
    <GlassDropdownMenu
      tempo="quick"
      onAction={key => {
        const option = options.find(item => item.value === key)
        if (option && option.value !== value) onChange(option.value)
      }}
    >
      <GlassDropdownMenuTrigger
        className={`ui-control ${className} shadow-sm backdrop-blur-md`}
        aria-label={compactIcon ? `${selected.label} — ${label}` : label}
        title={compactIcon ? undefined : `${label}: ${selected.label}`}
        data-size="md"
        data-collapse={compactIcon ? 'phone' : 'always'}
      >
        {compactIcon ? (
          <>
            <span className="ui-label" lang={selected.lang}>
              <StableLabel reserve={options.map(option => option.label)}>{selected.label}</StableLabel>
              <ChevronDown />
            </span>
            <span className="ui-compact-icon">{compactIcon}</span>
          </>
        ) : (
          selected.icon
        )}
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent
        ref={keepOverlayFocus}
        className="ui-menu"
        align="end"
        sideOffset={uiMetrics.overlayOffset}
      >
        {options.map(option => (
          <GlassDropdownMenuItem
            key={option.value}
            value={option.value}
            label={option.label}
            lang={option.lang}
            aria-current={option === selected}
          >
            {option.icon}
            {option.label}
            <Check aria-hidden="true" className={option === selected ? 'ml-auto' : 'ml-auto invisible'} />
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}

type ActionMenuProps = {
  label: string
  icon: ReactElement
  heading: ReactNode
  actions: readonly { id: string; label: string; icon: ReactElement; onSelect: () => void | Promise<void> }[]
  className?: string
}

export function ActionMenu({ label, icon, heading, actions, className = '' }: ActionMenuProps) {
  const labels = useUiLabels()
  return (
    <GlassDropdownMenu tempo="quick" pendingAnnouncement={labels.loading}>
      <GlassDropdownMenuTrigger
        className="ui-control shadow-sm backdrop-blur-md"
        aria-label={label}
        title={label}
        data-size="md"
        data-collapse="always"
      >
        {icon}
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent
        ref={keepOverlayFocus}
        className={`ui-menu ${className}`}
        align="end"
        sideOffset={uiMetrics.overlayOffset}
      >
        <div data-glass-item="" className="ui-menu-heading">
          {heading}
        </div>
        {actions.map(action => (
          <GlassDropdownMenuItem key={action.id} value={action.id} onSelect={action.onSelect}>
            {action.icon}
            {action.label}
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}
