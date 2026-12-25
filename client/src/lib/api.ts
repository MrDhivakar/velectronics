import { useCallback, useEffect, useState } from 'react'
export class ApiError extends Error { constructor(public status: number, message: string) { super(message) } }
export async function api<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`/api${path}`, { method, signal, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) throw new ApiError(res.status, data?.error ?? 'The server is not reachable')
  return data as T
}
export function useApi<T>(path: string) {
  const [state, set] = useState<{ path?: string; data?: T; error?: ApiError }>({})
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const c = new AbortController()
    api<T>(path, 'GET', undefined, c.signal)
      .then((data) => set({ path, data }))
      .catch((error) => { if (!c.signal.aborted) set({ path, error: error instanceof ApiError ? error : new ApiError(0, 'The server is not reachable') }) })
    return () => c.abort()
  }, [path, tick])
  const reload = useCallback(() => { set({}); setTick((t) => t + 1) }, [])
  const current = state.path === path ? state : {}
  return { data: current.data, error: current.error, loading: !current.data && !current.error, reload }
}
