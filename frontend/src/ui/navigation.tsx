import { Button } from '@ui-sdk/react/button'
import type { ComponentProps, ReactNode } from 'react'
import { Link as RouterLink } from 'wouter'

import { GlassButton } from '../vendor/liquid-glass/glass-button'
import { useUiLabels } from './labels'

export function Link({
  external,
  variant,
  className = '',
  children,
  ...props
}: ComponentProps<'a'> & {
  href: string
  external?: boolean
  variant?: 'glass-icon'
}) {
  const target = external ? '_blank' : props.target
  const rel = target === '_blank' ? 'noopener noreferrer' : props.rel
  if (variant === 'glass-icon')
    return (
      <GlassButton asChild className="ui-control" data-size="md" data-collapse="always">
        <a {...props} className={className} target={target} rel={rel}>
          {children}
        </a>
      </GlassButton>
    )
  return (
    <Button className={`ui-link ${className}`} render={<a {...props} target={target} rel={rel} />}>
      {children}
    </Button>
  )
}

type CardActionProps = {
  children: ReactNode
  className?: string
} & (
  | { href?: never; label?: string; onClick: () => void }
  | { href: string; label: string; identity: ReactNode; state?: unknown; onIntent?: () => void }
)

function modified(e: React.PointerEvent | React.KeyboardEvent) {
  return e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
}

export function ActionCard({ label, children, className = '', ...action }: CardActionProps) {
  const labels = useUiLabels()
  const classes = `ui-card ${className}`
  if (action.href !== undefined)
    return (
      <article className={classes}>
        <Button
          className="stretched"
          aria-label={label}
          render={<RouterLink href={action.href} state={action.state} />}
          onPointerDown={e => {
            if (!modified(e) && e.isPrimary && e.button === 0 && e.pointerType !== 'touch') action.onIntent?.()
          }}
          onKeyDown={e => {
            if (!modified(e) && !e.repeat && e.key === 'Enter') action.onIntent?.()
          }}
        >
          {action.identity}
        </Button>
        {children}
      </article>
    )
  return (
    <Button className={classes} onClick={action.onClick} aria-label={label} pendingAnnouncement={labels.loading}>
      {children}
    </Button>
  )
}
