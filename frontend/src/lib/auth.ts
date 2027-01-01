import { AuthClient } from '@supabase/auth-js'

import { authRequest } from './api/private'
import { isRecord } from './record'

const url = `${location.origin}/auth`
const storageKey = 'techstack.auth'

function browserStorage() {
  try {
    const persistent = window.localStorage
    const tab = window.sessionStorage
    return {
      getItem: (key: string) => (key === storageKey ? persistent : tab).getItem(key),
      removeItem: (key: string) => (key === storageKey ? persistent : tab).removeItem(key),
      setItem(key: string, value: string) {
        if (key !== storageKey) return tab.setItem(key, value)
        const session: unknown = JSON.parse(value)
        if (!isRecord(session)) throw new Error('Invalid auth session')
        delete session.provider_token
        delete session.provider_refresh_token
        persistent.setItem(key, JSON.stringify(session))
      },
    }
  } catch {
    return undefined
  }
}

const storage = browserStorage()
export const authClient = new AuthClient({
  url,
  storage,
  storageKey,
  flowType: 'pkce',
  detectSessionInUrl: false,
  autoRefreshToken: true,
  persistSession: !!storage,
  fetch: (input, init) => fetch(input, { ...init, ...authRequest(init?.signal) }),
})

if (import.meta.hot) {
  const hot: { dispose(cleanup: () => Promise<void>): void } = import.meta.hot
  hot.dispose(() => authClient.dispose())
}

export function sessionMatches(token: string) {
  try {
    const session: unknown = JSON.parse(storage?.getItem(storageKey) ?? 'null')
    return isRecord(session) && session.access_token === token
  } catch {
    return false
  }
}

type Provider = 'google' | 'github'

export class SignInError extends Error {
  constructor(readonly code: 'storageRequired' | `${Provider}StartFailed` | `${Provider}NotConfigured`) {
    super(code)
  }
}

export async function signIn(provider: Provider, signal: AbortSignal) {
  if (!storage || !crypto.subtle) throw new SignInError('storageRequired')
  try {
    const settings = await fetch(`${url}/settings`, authRequest(signal))
    if (!settings.ok) throw new Error()
    const data: unknown = await settings.json()
    if (!isRecord(data) || !isRecord(data.external)) throw new Error('Invalid provider settings')
    if (data.external[provider] === true) {
      const { data, error } = await authClient.signInWithOAuth({
        provider,
        options: { redirectTo: `${location.origin}/login`, skipBrowserRedirect: true },
      })
      if (error) throw error
      signal.throwIfAborted()
      location.assign(data.url)
      return
    }
  } catch {
    throw new SignInError(`${provider}StartFailed`)
  }
  throw new SignInError(`${provider}NotConfigured`)
}

export async function finishSignIn(): Promise<'signInDenied' | 'completeSignIn' | undefined> {
  if (!/^\/login\/?$/.test(location.pathname)) return
  const params = new URLSearchParams(location.search)
  const fragment = new URLSearchParams(location.hash.slice(1))
  const failed = [params, fragment].some(p => p.has('error') || p.has('error_description') || p.has('access_token'))
  if (!failed && !params.has('code')) return
  history.replaceState(null, '', '/login')
  const code = params.get('code')
  if (failed || !code) return 'signInDenied'
  try {
    const { error } = await authClient.exchangeCodeForSession(code)
    if (!error) return
  } catch {}
  return 'completeSignIn'
}
