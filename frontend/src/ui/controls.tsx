import type { ComponentProps, ReactNode } from 'react'
import { Button as SdkButton } from '@ui-sdk/react/button'
import { Toggle } from '@ui-sdk/react/toggle'
import { Check, ChevronDown, X } from 'lucide-react'
import { GlassButton } from '../vendor/liquid-glass/glass-button'
import { GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent, GlassDropdownMenuItem } from '../vendor/liquid-glass/glass-dropdown-menu'
import { GlassTabs, type GlassTabsProps } from '../vendor/liquid-glass/glass-tabs'
import { useUiLabels } from './labels'
import { uiMetrics } from './metrics'

const control = (className = '') => `ui-control ${className}`

type NativeButton = ComponentProps<'button'>
type ActionProps = Omit<NativeButton, 'onClick'> & { onClick?: React.MouseEventHandler<HTMLElement> }
type ButtonProps = ActionProps & {
  size?: 'sm' | 'md'
  icon?: ReactNode
} & (
  | { variant?: 'glass' | 'primary', collapse?: 'phone' | 'narrow' }
  | { variant: 'plain' | 'ghost' | 'link', collapse?: never }
)

function Action({ 'aria-pressed': pressed, type = 'button', value, ...props }: ActionProps) {
  const labels = useUiLabels()
  if (typeof pressed === 'boolean' && type === 'button' && value === undefined) {
    return <Toggle {...props} pressed={pressed} />
  }
  return <SdkButton {...props} type={type} value={value} aria-pressed={pressed} pendingAnnouncement={labels.loading} />
}

export function StableLabel({ reserve, children }: { reserve: string | string[], children: ReactNode }) {
  const labels = typeof reserve === 'string' ? [reserve] : reserve
  return <span className="ui-stable-label">
    {labels.map((label, index) => <span key={index} aria-hidden data-reserve={label} />)}
    <span>{children}</span>
  </span>
}

export function Button({ className = '', size = 'md', variant = 'glass', collapse, icon, children, ...rest }: ButtonProps) {
  const labels = useUiLabels()
  if (variant === 'plain' || variant === 'ghost' || variant === 'link') {
    return <Action {...rest} className={`ui-action ${className}`} data-variant={variant} data-size={size}>
      {icon}{children}
    </Action>
  }
  return <GlassButton {...rest} pendingAnnouncement={labels.loading} className={control(className)} size={size} icon={icon} iconPosition="start"
    material={variant === 'primary' ? 'tinted' : 'clear'} data-variant={variant} data-size={size} data-collapse={collapse}>
    {collapse ? <span className="ui-label">{children}</span> : children}
  </GlassButton>
}

export function IconButton({ label, className = '', ...props }: NativeButton & { label: string, size?: 'sm' | 'md' }) {
  return <Button {...props} variant="ghost" className={`ui-icon ${className}`} aria-label={label} />
}

type ChipProps = Omit<NativeButton, 'aria-pressed'> & { size?: 'sm' | 'md' } & (
  | { variant?: 'toggle' | 'category', selected: boolean }
  | { variant: 'remove', selected?: never, 'aria-label': string }
)

export function Chip({ variant = 'toggle', size = 'md', selected, children, className = '', ...props }: ChipProps) {
  return <Action {...props} className={`ui-chip ${className}`} data-variant={variant} data-size={size} aria-pressed={selected}>
    {children}
    {variant === 'remove' && <X size="var(--icon-sm)" aria-hidden />}
  </Action>
}

export type Choice<T extends string | number> = { value: T, label: string, icon?: ReactNode, lang?: string }
type ChoiceMenuProps<T extends string | number> = {
  label: string
  options: readonly Choice<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  compactIcon?: ReactNode
}

export function ChoiceMenu<T extends string | number>({ label, options, value, onChange, className, compactIcon }: ChoiceMenuProps<T>) {
  const selected = options.find(option => option.value === value) ?? options[0]
  if (!selected) return null
  return <GlassDropdownMenu tempo="quick" onAction={key => {
    const option = options.find(item => String(item.value) === key)
    if (option && option.value !== value) onChange(option.value)
  }}>
    <GlassDropdownMenuTrigger className={`${control(className)} shadow-sm backdrop-blur-md`} aria-label={label} title={`${label}: ${selected.label}`}
      data-size="md" data-collapse={compactIcon ? 'phone' : 'always'}>
      {compactIcon ? <>
        <span className="ui-label" lang={selected.lang}><StableLabel reserve={options.map(option => option.label)}>{selected.label}</StableLabel><ChevronDown /></span>
        <span className="ui-compact-icon">{compactIcon}</span>
      </> : selected.icon}
    </GlassDropdownMenuTrigger>
    <GlassDropdownMenuContent className="ui-menu" align="end" sideOffset={uiMetrics.overlayOffset}>
      {options.map(option => <GlassDropdownMenuItem key={option.value} value={String(option.value)} lang={option.lang} aria-current={option === selected}>
        {option.icon}{option.label}<Check aria-hidden="true" className={option === selected ? 'ml-auto' : 'ml-auto invisible'} />
      </GlassDropdownMenuItem>)}
    </GlassDropdownMenuContent>
  </GlassDropdownMenu>
}

type ActionMenuProps = {
  label: string
  icon: ReactNode
  heading: ReactNode
  actions: { label: string, icon: ReactNode, onSelect: () => void }[]
  className?: string
}

export function ActionMenu({ label, icon, heading, actions, className = '' }: ActionMenuProps) {
  const labels = useUiLabels()
  return <GlassDropdownMenu tempo="quick" pendingAnnouncement={labels.loading}>
    <GlassDropdownMenuTrigger className={`${control()} shadow-sm backdrop-blur-md`} aria-label={label} title={label}
      data-size="md" data-collapse="always">{icon}</GlassDropdownMenuTrigger>
    <GlassDropdownMenuContent className={`ui-menu ${className}`} align="end" sideOffset={uiMetrics.overlayOffset}>
      <div data-glass-item="" className="ui-menu-heading">{heading}</div>
      {actions.map(action => <GlassDropdownMenuItem key={action.label} value={action.label} onSelect={action.onSelect}>
        {action.icon}{action.label}
      </GlassDropdownMenuItem>)}
    </GlassDropdownMenuContent>
  </GlassDropdownMenu>
}

export function Tabs<T extends string>({ className = '', ...props }: Omit<GlassTabsProps<T>, 'surface' | 'size'>) {
  return <GlassTabs {...props} className={`ui-tabs ${className}`} surface="liquid" size="md" />
}
