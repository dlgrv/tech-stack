const requestTimeoutMs = 10_000

export function withDeadline(signal?: AbortSignal | null) {
  const timeout = AbortSignal.timeout(requestTimeoutMs)
  return signal ? AbortSignal.any([signal, timeout]) : timeout
}
