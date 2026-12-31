import { useLayoutEffect, useState } from 'react'
import { deleteBookmark, listBookmarks, mergeBookmarks, putBookmark, type CompanySummary } from '../lib/api/generated/catalog'
import { privateRequest } from '../lib/api/private'
import { createLocalStorage } from '../ui'
import { rejectSession, type Account } from './auth'
import { isCompanySlug } from './profile-route'

export type BookmarkTarget = Pick<CompanySummary, 'name' | 'slug'>
type Local = { guest: string[], pending: Record<string, string[]> }

const storage = createLocalStorage('techstack.saved')
let fallback: Local | undefined

function strings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((s): s is string => typeof s === 'string' && !!s))] : []
}

function readLocal(): Local {
  if (fallback) return fallback
  try {
    const value = JSON.parse(storage.get() ?? '[]')
    if (Array.isArray(value)) return { guest: strings(value), pending: {} }
    const pending = Object.fromEntries(Object.entries(value.pending).map(([id, entries]) => [id, strings(entries)]))
    return { guest: strings(value.guest), pending }
  } catch { return { guest: [], pending: {} } }
}

function updateLocal<T>(signal: AbortSignal, change: (local: Local) => T, guest = false): Promise<T> {
  const update = () => {
    signal.throwIfAborted()
    const local = fallback ? structuredClone(fallback) : readLocal()
    const result = change(local)
    const value = Object.keys(local.pending).length ? local : local.guest
    const written = Array.isArray(value) && !value.length ? storage.remove() : storage.set(JSON.stringify(value))
    if (!written && !guest) throw new Error('Could not persist bookmark migration')
    fallback = written ? undefined : local
    return result
  }
  return navigator.locks && storage.available()
    ? navigator.locks.request(storage.id, { signal }, update)
    : Promise.resolve(update())
}

function matches(entries: string[], company: BookmarkTarget) {
  return entries.includes(company.slug) || entries.includes(company.name)
}

function connect(account: Account | null | undefined, publish: () => void) {
  const id = account && account.id
  const controller = new AbortController()
  const { signal } = controller
  const request = () => privateRequest(account!.token, signal)
  const pending = new Set<string>()
  let local = id === null ? readLocal().guest : []
  let saved = new Set<string>()
  let loading = id !== null
  let error = false
  let companies: CompanySummary[] | undefined
  let queue = Promise.resolve()
  let claimGuest = true

  function run<T>(action: () => Promise<T>) {
    const result = queue.then(async () => {
      signal.throwIfAborted()
      try {
        return await action()
      } catch (cause) {
        signal.throwIfAborted()
        if (account && cause instanceof Error && 'status' in cause && cause.status === 401) rejectSession(account.token)
        throw cause
      }
    })
    queue = result.then(() => {}, () => {})
    return result
  }

  async function sync() {
    if (!id) return
    if (error) {
      loading = true
      error = false
      publish()
    }
    const data = readLocal()
    local = claimGuest && data.guest.length ? await updateLocal(signal, current => {
      const next = [...new Set([...(current.pending[id] ?? []), ...current.guest])]
      current.guest = []
      if (next.length) current.pending[id] = next
      return next
    }) : data.pending[id] ?? []
    claimGuest = false
    signal.throwIfAborted()
    const targets = companies?.filter(c => matches(local, c)) ?? []
    const slugs = targets.map(c => c.slug)
    let response
    if (!slugs.length) response = await listBookmarks(request())
    for (let i = 0; i < slugs.length; i += 500) {
      response = await mergeBookmarks({ slugs: slugs.slice(i, i + 500) }, request())
      signal.throwIfAborted()
    }
    signal.throwIfAborted()
    if (!Array.isArray(response?.slugs) || !response.slugs.every(s => typeof s === 'string' && isCompanySlug(s))) {
      throw new Error('Invalid bookmarks')
    }
    saved = new Set(response.slugs)
    if (slugs.some(slug => !saved.has(slug))) throw new Error('Incomplete bookmark merge')
    await acknowledge(targets)
    loading = false
    publish()
  }

  async function acknowledge(targets: BookmarkTarget[]) {
    if (!id || !targets.length) return
    const confirmed = new Set(targets.flatMap(c => [c.slug, c.name]))
    local = await updateLocal(signal, data => {
      const remaining = (data.pending[id] ?? []).filter(item => !confirmed.has(item))
      if (remaining.length) data.pending[id] = remaining
      else delete data.pending[id]
      return remaining
    })
    signal.throwIfAborted()
  }

  function failed() {
    if (signal.aborted) return
    loading = false
    error = true
    publish()
  }

  function retry() {
    if (id) void run(sync).catch(failed)
  }

  function start() {
    if (id === null) return storage.subscribe(() => {
      fallback = undefined
      local = readLocal().guest
      publish()
    })
    if (!id) return
    retry()
    const focus = () => { if (!document.hidden) retry() }
    window.addEventListener('focus', focus, { signal })
    document.addEventListener('visibilitychange', focus, { signal })
  }

  function isSaved(company: BookmarkTarget) {
    return matches(local, company) || saved.has(company.slug)
  }

  async function toggle(company: BookmarkTarget) {
    const { slug, name } = company
    if (loading || error || pending.has(slug)) throw new DOMException('Unavailable', 'AbortError')
    pending.add(slug)
    publish()
    try {
      return await run(async () => {
        if (id === null) {
          const next = await updateLocal(signal, data => {
            data.guest = matches(data.guest, company)
              ? data.guest.filter(s => s !== name && s !== slug) : [...data.guest, name]
            return data.guest
          }, true)
          signal.throwIfAborted()
          local = next
          return matches(local, company)
        }
        const remove = isSaved(company)
        await (remove ? deleteBookmark : putBookmark)(slug, request())
        signal.throwIfAborted()
        if (matches(local, company)) await acknowledge([company])
        if (remove) saved.delete(slug)
        else saved.add(slug)
        return !remove
      })
    } finally {
      pending.delete(slug)
      if (!signal.aborted) publish()
    }
  }

  const unsubscribe = start()
  return {
    account, isSaved, toggle, retry,
    isPending: ({ slug }: Pick<BookmarkTarget, 'slug'>) => pending.has(slug),
    get loading() { return loading },
    get error() { return error },
    catalog(data: CompanySummary[] | undefined) {
      companies = data
      if (id && data && local.length) retry()
    },
    close() {
      controller.abort()
      unsubscribe?.()
    },
  }
}

export function useBookmarks(companies: CompanySummary[] | undefined, account: Account | null | undefined) {
  const [session, setSession] = useState<ReturnType<typeof connect>>()
  const [, render] = useState(0)
  useLayoutEffect(() => {
    const next = connect(account, () => render(n => n + 1))
    setSession(next)
    return () => next.close()
  }, [account])
  const current = session?.account === account ? session : undefined
  useLayoutEffect(() => current?.catalog(companies), [companies, current])
  return {
    isSaved: current?.isSaved ?? (() => false),
    isPending: current?.isPending ?? (() => false),
    loading: current?.loading ?? true,
    error: current?.error ?? false,
    toggle: current?.toggle ?? (async (): Promise<boolean> => { throw new DOMException('Unavailable', 'AbortError') }),
    retry: current?.retry ?? (() => {}),
  }
}
