import { useCallback, useEffect, useRef, useState } from 'react'
import { createLocalStorage } from '../ui'
import { companies } from './catalog'

const storage = createLocalStorage('techstack.saved')

function parseSaved(raw: string | null): string[] {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(saved) ? companies.map(c => c.name).filter(name => saved.includes(name)) : []
  } catch { return [] }
}

export function useBookmarks() {
  const [saved, setSaved] = useState(() => parseSaved(storage.get()))
  const current = useRef(saved)
  useEffect(() => storage.subscribe(raw => {
    current.current = parseSaved(raw)
    setSaved(current.current)
  }), [])
  const toggle = useCallback((name: string) => {
    const prev = current.current
    const active = prev.includes(name)
    const next = active ? prev.filter(s => s !== name) : [...prev, name]
    // The SDK notifies this tab too. Keep a session-only copy if storage is blocked.
    if (!storage.set(JSON.stringify(next))) {
      current.current = next
      setSaved(next)
    }
    return !active
  }, [])
  return { saved, toggle }
}
