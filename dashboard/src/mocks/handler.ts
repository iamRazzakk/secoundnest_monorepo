import { can } from '@/lib/domain'
import { userForToken } from './accounts'
import { forbidden, json, matchPath } from './router'
import { allRoutes } from './routes'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** In-browser fake backend. Mirrors the routes the real API is expected to expose. */
export async function handleMockRequest(request: Request, base: string): Promise<Response> {
  await delay(200 + Math.random() * 300)
  const url = new URL(request.url)
  const path = url.pathname.replace(new URL(base).pathname, '').replace(/^\/+|\/+$/g, '')

  for (const route of allRoutes) {
    if (route.method !== request.method) continue
    const params = matchPath(route.path, path)
    if (!params) continue
    const token = request.headers.get('Authorization')?.replace(/^Bearer /, '')
    const user = userForToken(token) ?? null
    if (route.requires && !can(user?.role, route.requires)) return forbidden()
    const result = await route.handler({
      params,
      query: url.searchParams,
      request,
      user,
      body: async <T>() => {
        const type = request.headers.get('content-type') ?? ''
        return (
          type.includes('multipart/form-data') ? await request.formData() : await request.json()
        ) as T
      },
    })
    return result instanceof Response ? result : json(result ?? null)
  }
  return json({ message: `Mock route not found: ${request.method} ${path}` }, 404)
}
