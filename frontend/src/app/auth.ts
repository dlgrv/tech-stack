import { useSyncExternalStore } from 'react'
import type account from '../i18n/locales/en/account.json'
import { authClient, finishSignIn, sessionMatches, SignInError } from '../lib/auth'
import { getMe, type Me } from '../lib/api/generated/catalog'
import { privateRequest } from '../lib/api/private'

export { signIn } from '../lib/auth'

export type AuthMessage = `errors.${keyof typeof account.errors}`

export function signInErrorKey(error: unknown): AuthMessage {
  return error instanceof SignInError ? `errors.${error.code}` : 'errors.startSignIn'
}

export type AuthState =
  | { status: 'guest' | 'loading', user?: undefined, message?: AuthMessage }
  | { status: 'error', user?: undefined, message: AuthMessage }
  | { status: 'signed-in', user: Me, message?: undefined }

export type Account = { id: string, token: string }
type Snapshot = { auth: AuthState, account?: Account | null }

const listeners = new Set<() => void>()
let snapshot: Snapshot = { auth: { status: 'loading' } }
let request: AbortController | undefined
let currentToken: string | undefined

function publish(auth: AuthState, account?: Account | null) {
  snapshot = { auth, account }
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAuth() {
  return useSyncExternalStore(subscribe, () => snapshot)
}

function reset() {
  request?.abort()
  currentToken = undefined
  publish({ status: 'loading' })
}

export function signOut() {
  const token = currentToken
  reset()
  if (token && !sessionMatches(token)) return restore()
  return endSession()
}

async function endSession() {
  try {
    const { error } = await authClient.signOut({ scope: 'local' })
    if (error && !currentToken) publish({ status: 'guest', message: 'errors.logoutUnconfirmed' }, null)
  } catch {
    if (!currentToken) publish({ status: 'error', message: 'errors.signOut' })
  }
}

export function rejectSession(token: string) {
  if (currentToken !== token) return
  reset()
  void restore(undefined, token)
}

async function verify(token?: string, message?: AuthMessage) {
  if (token && token === currentToken) return
  reset()
  if (!token) return publish({ status: 'guest', message }, null)
  currentToken = token
  request = new AbortController()
  const { signal } = request
  try {
    const user = await getMe(privateRequest(token, signal))
    if (signal.aborted) return
    if (!user?.id || ![user.id, user.name, user.email, user.avatarUrl].every(v => typeof v === 'string')) {
      throw new Error('invalidProfile')
    }
    publish({ status: 'signed-in', user }, { token, id: user.id })
  } catch (error) {
    if (signal.aborted) return
    if (error instanceof Error && 'status' in error && error.status === 401) return rejectSession(token)
    publish({ status: 'error', message: 'errors.loadAccount' })
  }
}

export function retryAuth() {
  reset()
  void restore()
}

async function restore(message?: AuthMessage, endingToken?: string) {
  const before = snapshot
  try {
    const { data, error } = await authClient.getSession()
    if (before !== snapshot) return
    if (error) throw error
    const token = data.session?.access_token
    if (endingToken && token === endingToken) return endSession()
    if (!token && snapshot.auth.status === 'guest') return
    await verify(token, message)
  } catch {
    if (before === snapshot) {
      reset()
      publish({ status: 'error', message: 'errors.restoreSession' })
    }
  }
}

async function start() {
  const failure = await finishSignIn()
  const { data: { subscription } } = authClient.onAuthStateChange(event => {
    if (event !== 'INITIAL_SESSION') void restore()
  })
  const events = new AbortController()
  const checkSession = () => { if (!document.hidden) void restore() }
  document.addEventListener('visibilitychange', checkSession, { signal: events.signal })
  window.addEventListener('pageshow', checkSession, { signal: events.signal })
  if (import.meta.hot) import.meta.hot.dispose(() => {
    events.abort()
    subscription.unsubscribe()
    request?.abort()
  })
  await restore(failure ? `errors.${failure}` : undefined)
}

void start()
