import { api } from '@/lib/api-client'
import type { ApprovalDecision, CreateEstimatePayload, Estimate, LineItemPayload } from './types'

export const fetchEstimates = () => api.get('estimates').json<Estimate[]>()

export const fetchEstimate = (id: string) => api.get(`estimates/${id}`).json<Estimate>()

export const createEstimate = (payload: CreateEstimatePayload) =>
  api.post('estimates', { json: payload }).json<Estimate>()

export const updateEstimate = (id: string, items: LineItemPayload[], send = false) =>
  api.put(`estimates/${id}`, { json: { items, send } }).json<Estimate>()

export const sendEstimate = (id: string) => api.post(`estimates/${id}/send`).json<Estimate>()

/** Mock-only: pretend the customer approved/declined items on the portal. */
export const simulateDecisions = (id: string, decisions: Record<string, ApprovalDecision>) =>
  api.post(`estimates/${id}/simulate-decisions`, { json: { decisions } }).json<Estimate>()
