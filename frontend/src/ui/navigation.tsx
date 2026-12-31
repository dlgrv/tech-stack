import { Button } from '@ui-sdk/react/button'
import type { ComponentProps, ReactNode } from 'react'
import { GlassButton } from '../vendor/liquid-glass/glass-button'
import { useUiLabels } from './labels'

export function Link({ external, variant, className = '', children, ...props }: ComponentProps<'a'> & {
  href: string, external?: boolean, variant?: 'glass-icon'
}) {
  const target = external ? '_blank' : props.target
  const rel = target === '_blank' ? 'noopener noreferrer' : props.rel
  if (variant === 'glass-icon') return <GlassButton asChild className="ui-control" data-size="md" data-collapse="always">
    <a {...props} className={className} target={target} rel={rel}>{children}</a>
  </GlassButton>
  return <Button className={`ui-link ${className}`} render={<a {...props} target={target} rel={rel} />}>{children}</Button>
}

type CardActionProps = {
  children: ReactNode
  className?: string
  onClick: () => void
  onIntent?: () => void
} & (
  | { overlay?: false, label?: string }
  | { overlay: true, label: string }
)

export function ActionCard({ overlay, label, onClick, onIntent, children, className = '' }: CardActionProps) {
  const labels = useUiLabels()
  const intent = onIntent && {
    onPointerDown: (e: React.PointerEvent) => { if (e.isPrimary && e.button === 0 && e.pointerType !== 'touch') onIntent() },
    onKeyDown: (e: React.KeyboardEvent) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) onIntent() },
  }
  const classes = `ui-card ${className}`
  if (overlay) return <article data-glass-in="" className={classes}>
    <Button className="stretched" {...intent} onClick={onClick} aria-label={label} pendingAnnouncement={labels.loading} />
    {children}
  </article>
  return <Button data-glass-in="" className={classes} {...intent} onClick={onClick} aria-label={label} pendingAnnouncement={labels.loading}>{children}</Button>
}
