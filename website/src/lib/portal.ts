import 'server-only'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import type { PortalData } from '@/types/portal'
import { ApiError, apiFetch } from './api'

/**
 * Resolve a magic-link token (M9). Wrapped in React.cache so the layout and page
 * share one backend call per request. The backend validates the token, its expiry
 * and its job scope; an invalid token is a 404, never an error page with details.
 */
export const getPortal = cache(async (token: string): Promise<PortalData> => {
  try {
    return await apiFetch<PortalData>(`portal/${encodeURIComponent(token)}`)
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 410)) notFound()
    throw error
  }
})
