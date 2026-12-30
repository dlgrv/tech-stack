import { Button } from '@ui-sdk/react/button'
import type { ComponentProps, ReactNode } from 'react'

export function Link({ external, className = '', children, ...props }: ComponentProps<'a'> & { href: string, external?: boolean }) {
  const target = external ? '_blank' : props.target
  const rel = target === '_blank' ? 'noopener noreferrer' : props.rel
  return <Button className={`ui-link ${className}`} render={<a {...props} target={target} rel={rel} />}>{children}</Button>
}

type CardActionProps = {
  children: ReactNode
  className?: string
  onClick: () => void
} & (
  | { overlay?: false, label?: string }
  | { overlay: true, label: string }
)

// An overlay is a sibling of secondary actions, never a button containing buttons.
export function ActionCard({ overlay, label, onClick, children, className = '' }: CardActionProps) {
  const classes = `ui-card ${className}`
  if (overlay) return <article data-glass-in="" className={classes}>
    <Button className="stretched" onClick={onClick} aria-label={label} />
    {children}
  </article>
  return <Button data-glass-in="" className={classes} onClick={onClick} aria-label={label}>{children}</Button>
}
