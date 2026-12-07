import type { Action } from '@/lib/domain'
import type { AuthUser } from '@/stores/auth-store'

/** Route definitions for the in-browser mock API. One file per feature in mocks/routes/. */
export interface MockContext {
  params: Record<string, string>
  query: URLSearchParams
  request: Request
  /** Parsed JSON body (or FormData for multipart requests). */
  body: <T = unknown>() => Promise<T>
  /** Signed-in user from the Bearer token, as the real backend would resolve it. */
  user: AuthUser | null
}

export interface MockRoute {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Path after the API base, with :params, e.g. 'jobs/:jobId/stage'. */
  path: string
  /** Permission the caller needs (see lib/domain/permissions). Without it the route answers 403. */
  requires?: Action
  handler: (ctx: MockContext) => unknown | Response | Promise<unknown | Response>
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })

export const notFound = (what = 'Not found') => json({ message: what }, 404)
export const forbidden = (message = 'You do not have permission to do this') =>
  json({ message }, 403)
export const badRequest = (message: string) => json({ message }, 400)

export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split('/')
  const b = path.split('/')
  if (a.length !== b.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i])
    else if (a[i] !== b[i]) return null
  }
  return params
}
