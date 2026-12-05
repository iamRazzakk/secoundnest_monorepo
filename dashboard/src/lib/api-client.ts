import ky from 'ky'
import { env } from '@/config/env'
import { useAuthStore } from '@/stores/auth-store'

/**
 * Shared HTTP client. Every request carries the access token; the backend derives
 * garage_id from the token, so tenant scoping never depends on the client.
 */
export const api = ky.create({
  prefix: env.VITE_API_BASE_URL,
  timeout: 20_000,
  retry: { limit: 2, methods: ['get'] },
  hooks: {
    beforeRequest: [
      async ({ request }) => {
        const token = useAuthStore.getState().accessToken
        if (token) request.headers.set('Authorization', `Bearer ${token}`)

        // Mock mode: answer in the browser. Loaded lazily, so it never ships in a real build.
        if (env.VITE_USE_MOCKS) {
          const { handleMockRequest } = await import('@/mocks/handler')
          return handleMockRequest(request, env.VITE_API_BASE_URL)
        }
      },
    ],
    afterResponse: [
      ({ response }) => {
        if (response.status === 401) useAuthStore.getState().logout()
      },
    ],
  },
})
