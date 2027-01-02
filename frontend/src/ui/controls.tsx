import { Button as SdkButton } from '@ui-sdk/react/button'
import { Toggle } from '@ui-sdk/react/toggle'
import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { GlassButton } from '../vendor/liquid-glass/glass-button'
import { useUiLabels } from './labels'

type NativeButton = ComponentProps<'button'> & Pick<ComponentProps<typeof SdkButton>, 'focusableWhenDisabled'>
type ActionProps = Omit<NativeButton, 'onClick'> & { onClick?: React.MouseEventHandler<HTMLElement> }
type ButtonProps = ActionProps & {
  size?: 'sm' | 'md'
  icon?: ReactNode
} & (
    | { variant?: 'glass' | 'primary'; collapse?: 'phone' | 'narrow' }
    | { variant: 'plain' | 'ghost' | 'link'; collapse?: never }
  )

function Action({ 'aria-pressed': pressed, type = 'button', value, ...props }: ActionProps) {
  const labels = useUiLabels()
  if (typeof pressed === 'boolean' && type === 'button' && value === undefined) {
    return <Toggle {...props} pressed={pressed} onClick={props.disabled ? undefined : props.onClick} />
  }
  return <SdkButton {...props} type={type} value={value} aria-pressed={pressed} pendingAnnouncement={labels.loading} />
}

export function Button({
  className = '',
  size = 'md',
  variant = 'glass',
  collapse,
  icon,
  children,
  ...rest
}: ButtonProps) {
  const labels = useUiLabels()
  if (variant === 'plain' || variant === 'ghost' || variant === 'link') {
    return (
      <Action {...rest} className={`ui-action ${className}`} data-variant={variant} data-size={size}>
        {icon}
        {children}
      </Action>
    )
  }
  return (
    <GlassButton
      {...rest}
      pendingAnnouncement={labels.loading}
      className={`ui-control ${className}`}
      size={size}
      icon={icon}
      iconPosition="start"
      material={variant === 'primary' ? 'tinted' : 'clear'}
      data-variant={variant}
      data-size={size}
      data-collapse={collapse}
    >
      {collapse ? <span className="ui-label">{children}</span> : children}
    </GlassButton>
  )
}

export function IconButton({ label, className = '', ...props }: NativeButton & { label: string; size?: 'sm' | 'md' }) {
  return <Button {...props} variant="ghost" className={`ui-icon ${className}`} aria-label={label} />
}

type ChipProps = Omit<NativeButton, 'aria-pressed'> & { size?: 'sm' | 'md' } & (
    | { variant?: 'toggle' | 'category'; selected: boolean }
    | { variant: 'remove'; selected?: never; 'aria-label': string }
  )

export function Chip({ variant = 'toggle', size = 'md', selected, children, className = '', ...props }: ChipProps) {
  return (
    <Action
      {...props}
      className={`ui-chip ${className}`}
      data-variant={variant}
      data-size={size}
      aria-pressed={selected}
    >
      {children}
      {variant === 'remove' && <X size="var(--icon-sm)" aria-hidden />}
    </Action>
  )
}
