import 'server-only'
import { serverEnv } from './env'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

/** Server-side fetch to the backend. Data is fresh on every request unless the caller caches it. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${serverEnv.API_BASE_URL}/${path.replace(/^\//, '')}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new ApiError(res.status, `API ${res.status} on ${path}`)
  return res.json() as Promise<T>
}
