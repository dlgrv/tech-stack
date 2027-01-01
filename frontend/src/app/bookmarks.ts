import { useLayoutEffect, useState } from 'react'
import { deleteBookmark, listBookmarks, mergeBookmarks, putBookmark, type CompanySummary } from '../lib/api/generated/catalog'
import { privateRequest } from '../lib/api/private'
import { rejectSession, verifiedAccess, type Account, type AuthState } from './auth'
import { isCompanySlug } from './profile-route'
import { acknowledge, claim, guestSaved, matches, matchesEntry, readLocal, setGuest, watchGuest, withMigration, type BookmarkTarget } from './bookmark-storage'
export type { BookmarkTarget } from './bookmark-storage'

function connect(account: Account | null | undefined, publish: () => void) {
  const id = account && account.id
  const controller = new AbortController()
  const { signal } = controller
  const pending = new Set<string>()
  let local = id === null ? readLocal().guest : []
  let saved = new Set<string>()
  let loading = id !== null
  let error = false
  let companies: CompanySummary[] | undefined
  let queue = Promise.resolve()
  let claimGuest = true

  async function send<T>(call: (options: RequestInit) => Promise<T>) {
    if (!account) throw new DOMException('Unavailable', 'AbortError')
    const { token } = await verifiedAccess(account, signal)
    try {
      return await call(privateRequest(token, signal))
    } catch (cause) {
      signal.throwIfAborted()
      if (cause instanceof Error && 'status' in cause && cause.status === 401) rejectSession(token)
      throw cause
    }
  }

  function run<T>(action: () => Promise<T>) {
    const result = queue.then(() => {
      signal.throwIfAborted()
      return action()
    })
    queue = result.then(() => {}, () => {})
    return result
  }

  async function sync(id: string, verification: AbortSignal) {
    if (error) {
      loading = true
      error = false
      publish()
    }
    // A new token revokes the right to reserve guest data even if this queue
    // survives. The storage lock must also check the lease before writing.
    local = await claim(id, claimGuest, verification)
    claimGuest = false
    signal.throwIfAborted()
    const targets = companies?.filter(c => matches(local, c)) ?? []
    const slugs = targets.map(c => c.slug)
    let response
    if (!slugs.length) response = await send(listBookmarks)
    for (let i = 0; i < slugs.length; i += 500) {
      response = await send(options => mergeBookmarks({ slugs: slugs.slice(i, i + 500) }, options))
      signal.throwIfAborted()
    }
    signal.throwIfAborted()
    if (!Array.isArray(response?.slugs) || !response.slugs.every(s => typeof s === 'string' && isCompanySlug(s))) {
      throw new Error('Invalid bookmarks')
    }
    const next = new Set(response.slugs)
    if (slugs.some(slug => !next.has(slug))) throw new Error('Incomplete bookmark merge')
    if (targets.length) local = await acknowledge(id, targets, signal)
    signal.throwIfAborted()
    // A completed merge still needs acknowledgement, but its list can be stale.
    if (verification.aborted) return
    saved = next
    loading = false
    publish()
  }

  function failed() {
    if (signal.aborted) return
    loading = false
    error = true
    publish()
  }

  function retry() {
    if (!account) return
    void run(async () => {
      const { verification } = await verifiedAccess(account, signal)
      const lease = AbortSignal.any([signal, verification])
      try {
        await withMigration(account.id, lease, () => sync(account.id, lease))
      } catch (cause) {
        if (!lease.aborted) throw cause
      }
    }).catch(failed)
  }

  function start() {
    if (id === null) return watchGuest(entries => {
      local = entries
      publish()
    })
    if (!id) return
    const focus = () => { if (!document.hidden) retry() }
    window.addEventListener('focus', focus, { signal })
    document.addEventListener('visibilitychange', focus, { signal })
  }

  function isSaved(company: BookmarkTarget) {
    return id === null ? guestSaved(local, company) : matches(local, company) || saved.has(company.slug)
  }

  async function setSaved(company: BookmarkTarget, added: boolean) {
    const { slug } = company
    if (id === undefined || loading || error || pending.has(slug)) throw new DOMException('Unavailable', 'AbortError')
    pending.add(slug)
    publish()
    try {
      return await run(async () => {
        if (id === null) {
          const { result, persisted } = await setGuest(company, added, signal)
          signal.throwIfAborted()
          local = result
          return { persisted }
        }
        return withMigration(id, signal, async () => {
          await send(options => (added ? putBookmark : deleteBookmark)(slug, options))
          signal.throwIfAborted()
          if (matches(readLocal().pending[id] ?? [], company)) local = await acknowledge(id, [company], signal)
          else local = local.filter(entry => !matchesEntry(entry, company))
          if (added) saved.add(slug)
          else saved.delete(slug)
          return { persisted: true }
        })
      })
    } catch (cause) {
      // Delay failure feedback until we know whether the same owner is still here.
      // Never replay a mutation whose outcome might be unknown.
      if (account) await verifiedAccess(account, signal)
      throw cause
    } finally {
      pending.delete(slug)
      if (!signal.aborted) publish()
    }
  }

  const unsubscribe = start()
  return {
    account, isSaved, setSaved, retry,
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

export function useBookmarks(companies: CompanySummary[] | undefined, account: Account | null | undefined, auth: AuthState) {
  const [session, setSession] = useState<ReturnType<typeof connect>>()
  const [, render] = useState(0)
  useLayoutEffect(() => {
    const next = connect(account, () => render(n => n + 1))
    setSession(next)
    return () => next.close()
  }, [account])
  useLayoutEffect(() => session?.catalog(companies), [companies, session])
  const current = auth.status !== 'loading' && session?.account === account ? session : undefined
  // Every successful /me publishes a new auth state, even for the same owner.
  // Refresh behind queued clicks rather than replacing the queue or replaying them.
  useLayoutEffect(() => {
    if (auth.status === 'signed-in') current?.retry()
  }, [current, auth])
  return {
    isSaved: current?.isSaved ?? (() => false),
    isPending: current?.isPending ?? (() => false),
    loading: current?.loading ?? true,
    error: current?.error ?? false,
    setSaved: current?.setSaved ?? (async (): Promise<{ persisted: boolean }> => { throw new DOMException('Unavailable', 'AbortError') }),
    retry: current?.retry ?? (() => {}),
  }
}
