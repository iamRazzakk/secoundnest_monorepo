import { api } from '@/lib/api-client'
import type { Estimate, LineItemPayload } from '@/features/estimates/types'
import type { RepairRequest } from './types'

export const fetchRepairRequests = () => api.get('repair-requests').json<RepairRequest[]>()

export const fetchRepairRequest = (id: string) =>
  api.get(`repair-requests/${id}`).json<RepairRequest>()

export const markRepairRequestSeen = (id: string) =>
  api.post(`repair-requests/${id}/seen`).json<RepairRequest>()

export const sendQuotation = (id: string, items: LineItemPayload[]) =>
  api.post(`repair-requests/${id}/quotation`, { json: { items } }).json<RepairRequest>()

/** Mock-only: the customer taps "Buy Now" on the portal. */
export const simulateBuyNow = (id: string) =>
  api.post(`repair-requests/${id}/simulate-accept`).json<RepairRequest>()

/** Adds the accepted quotation to the job as an approved estimate. */
export const addToJob = (id: string) =>
  api.post(`repair-requests/${id}/add-to-job`).json<Estimate>()
