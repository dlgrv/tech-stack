import type { CompanySummary } from '../lib/api/generated/catalog'
import { createLocalStorage } from '../ui/core'
import { isCompanySlug } from './profile-route'

export type BookmarkTarget = Pick<CompanySummary, 'name' | 'slug'>
// Plain strings in existing guest arrays and pending imports are company names.
type Entry = string | { slug: string }
type Local = { guest: Entry[], pending: Record<string, Entry[]> }

const storage = createLocalStorage('techstack.saved')
// Temporary changes belong to the guest view, never to a pending import.
const temporary = new Map<string, boolean>()

function entries(value: unknown): Entry[] {
  const unique = new Map<string, Entry>()
  if (Array.isArray(value)) for (const item of value) {
    if (typeof item === 'string' && item) unique.set(`name:${item}`, item)
    else if (typeof item?.slug === 'string' && isCompanySlug(item.slug)) unique.set(`slug:${item.slug}`, { slug: item.slug })
  }
  return [...unique.values()]
}

export function readLocal(): Local {
  try {
    const value = JSON.parse(storage.get() ?? '[]')
    if (Array.isArray(value)) return { guest: entries(value), pending: {} }
    const pending = Object.fromEntries(Object.entries(value.pending).map(([id, items]) => [id, entries(items)]))
    return { guest: entries(value.guest), pending }
  } catch { return { guest: [], pending: {} } }
}

async function updateLocal<T>(signal: AbortSignal, change: (local: Local) => T, guest = false) {
  const update = (memoryOnly = false) => {
    signal.throwIfAborted()
    const local = readLocal()
    const result = change(local)
    const value = Object.keys(local.pending).length ? local : local.guest
    const written = !memoryOnly && (Array.isArray(value) && !value.length ? storage.remove() : storage.set(JSON.stringify(value)))
    if (!written && !guest) throw new Error('Could not persist bookmark migration')
    return { result, persisted: written }
  }
  try {
    if (!navigator.locks) return update()
    return await navigator.locks.request(storage.id, { signal }, () => update())
  } catch (cause) {
    // A denied lock must never turn into an unlocked write or import.
    if (guest && cause instanceof DOMException && cause.name === 'SecurityError') return update(true)
    throw cause
  }
}

export function matchesEntry(entry: Entry, company: BookmarkTarget) {
  return typeof entry === 'string' ? entry === company.name : entry.slug === company.slug
}

export function matches(items: Entry[], company: BookmarkTarget) {
  return items.some(item => matchesEntry(item, company))
}

export function guestSaved(items: Entry[], company: BookmarkTarget) {
  return temporary.get(company.slug) ?? matches(items, company)
}

export function watchGuest(onChange: (entries: Entry[]) => void) {
  return storage.subscribe(() => onChange(readLocal().guest))
}

export async function setGuest(company: BookmarkTarget, added: boolean, signal: AbortSignal) {
  const change = await updateLocal(signal, data => {
    data.guest = data.guest.filter(item => !matchesEntry(item, company))
    if (added) data.guest.push({ slug: company.slug })
    return data.guest
  }, true)
  if (change.persisted) temporary.delete(company.slug)
  else temporary.set(company.slug, added)
  return change
}

// Separate lock: a slow merge must not block unrelated guest writes. Re-read
// pending inside the lock, after the previous tab has acknowledged its merge.
export async function withMigration<T>(id: string, signal: AbortSignal, action: () => Promise<T>) {
  const { guest, pending } = readLocal()
  if (!navigator.locks || (!guest.length && !pending[id]?.length)) return action()
  return navigator.locks.request(`${storage.id}:merge:${id}`, { signal }, action)
}

export async function claim(id: string, includeGuest: boolean, signal: AbortSignal) {
  signal.throwIfAborted()
  const data = readLocal()
  if (!includeGuest || !data.guest.length) return data.pending[id] ?? []
  const { result } = await updateLocal(signal, current => {
    const next = entries([...(current.pending[id] ?? []), ...current.guest])
    current.guest = []
    if (next.length) current.pending[id] = next
    return next
  })
  return result
}

export async function acknowledge(id: string, targets: BookmarkTarget[], signal: AbortSignal) {
  const names = new Set(targets.map(c => c.name)), slugs = new Set(targets.map(c => c.slug))
  const { result } = await updateLocal(signal, data => {
    const remaining = (data.pending[id] ?? []).filter(item => typeof item === 'string' ? !names.has(item) : !slugs.has(item.slug))
    if (remaining.length) data.pending[id] = remaining
    else delete data.pending[id]
    return remaining
  })
  return result
}
