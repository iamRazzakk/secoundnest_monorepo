import 'server-only'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import type {
  Estimate,
  InvoiceView,
  JobPhoto,
  PortalData,
  Rating,
  RepairRequest,
  ServicesView,
} from '@/types/portal'
import { ApiError, apiFetch } from './api'
import { isMockMode } from './env'
import * as mock from './mock/store'

/**
 * Portal data access (M9). Every read is scoped by the magic-link token and wrapped in
 * React.cache so the layout and page share one lookup per request. With USE_MOCKS=true the
 * in-memory demo store answers; otherwise the backend does. An invalid or expired token is a
 * 404, never an error page with details.
 */
async function read<T>(token: string, path: string, fromMock: (token: string) => T): Promise<T> {
  try {
    if (isMockMode) return fromMock(token)
    return await apiFetch<T>(`portal/${encodeURIComponent(token)}${path}`)
  } catch (error) {
    if (error instanceof mock.MockNotFound) notFound()
    if (error instanceof ApiError && (error.status === 404 || error.status === 410)) notFound()
    throw error
  }
}

export const getPortal = cache((token: string): Promise<PortalData> =>
  read(token, '', mock.mockPortal),
)
export const getEstimate = cache((token: string): Promise<Estimate | null> =>
  read(token, '/estimate', mock.mockEstimate),
)
export const getPhotos = cache((token: string): Promise<JobPhoto[]> =>
  read(token, '/photos', mock.mockPhotos),
)
export const getInvoice = cache((token: string): Promise<InvoiceView> =>
  read(token, '/invoice', mock.mockInvoice),
)
export const getServices = cache((token: string): Promise<ServicesView> =>
  read(token, '/services', mock.mockServices),
)
export const getRequests = cache((token: string): Promise<RepairRequest[]> =>
  read(token, '/requests', mock.mockRequests),
)
export const getRating = cache((token: string): Promise<Rating | null> =>
  read(token, '/rating', mock.mockRating),
)

export const paymentMode = (): 'mock' | 'live' => (isMockMode ? 'mock' : 'live')
