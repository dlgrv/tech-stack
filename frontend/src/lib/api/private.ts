export function authRequest(signal?: AbortSignal | null): RequestInit {
  const timeout = AbortSignal.timeout(10_000)
  return {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    cache: 'no-store',
    redirect: 'error',
  }
}

export function privateRequest(token: string, signal?: AbortSignal): RequestInit {
  return { ...authRequest(signal), headers: { Authorization: `Bearer ${token}` } }
}
