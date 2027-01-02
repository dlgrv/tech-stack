import { FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts'
import { Search } from 'lucide-react'
import { useRef } from 'react'

import { GlassInput } from '../vendor/liquid-glass/glass-input'
import { useUiLabels } from './labels'

type FieldProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function SearchField({
  label,
  value,
  onValueChange,
  placeholder = label,
  className = '',
  variant = 'glass',
  shortcut,
  onSubmit,
}: FieldProps & {
  onSubmit?: () => void
  variant?: 'glass' | 'plain'
  shortcut?: boolean
}) {
  const labels = useUiLabels()
  const input = useRef<HTMLInputElement>(null)
  const hint = useShortcutHint('mod+k')
  const focusSearch = () => input.current?.focus()
  const when = () =>
    !document.querySelector('[role=dialog][aria-modal="true"], dialog[open]') && !input.current?.closest('[inert]')
  useShortcut(shortcut ? 'ctrl+k' : null, focusSearch, { when })
  useShortcut(shortcut ? 'meta+k' : null, focusSearch, { when })

  const props = {
    ref: input,
    value,
    placeholder,
    autoComplete: 'off',
    'aria-label': label,
    'aria-keyshortcuts': shortcut ? 'Control+K Meta+K' : undefined,
    onValueChange: (next: string) => onValueChange(next),
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.nativeEvent.isComposing) return
      if (e.key === 'Escape' && value) {
        e.preventDefault()
        e.stopPropagation()
        onValueChange('')
      }
      if (e.key === 'Enter') onSubmit?.()
    },
  }
  if (variant === 'plain') return <Input {...props} className={`ui-field ${className}`} type="search" />
  return (
    <GlassInput
      {...props}
      type="search"
      className={`ui-search w-full ${className}`}
      size="lg"
      start={<Search />}
      end={shortcut && !value ? <kbd aria-hidden>{hint.text}</kbd> : null}
      clearLabel={labels.clearSearch}
    />
  )
}

export function ReadOnlyField({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <FieldLabel className={`ui-readonly ${className}`}>
      {label}
      <Input className="ui-field" readOnly value={value} onFocus={e => e.currentTarget.select()} />
    </FieldLabel>
  )
}
