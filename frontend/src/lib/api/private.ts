import { withDeadline } from './deadline'

export function authRequest(signal?: AbortSignal | null): RequestInit {
  return {
    signal: withDeadline(signal),
    cache: 'no-store',
    redirect: 'error',
  }
}

export function privateRequest(token: string, signal?: AbortSignal): RequestInit {
  return { ...authRequest(signal), headers: { Authorization: `Bearer ${token}` } }
}
