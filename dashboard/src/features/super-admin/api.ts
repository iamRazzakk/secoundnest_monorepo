import { api } from '@/lib/api-client'
import type {
  CreateGaragePayload,
  Garage,
  GarageCredentials,
  GarageProfilePatch,
  GarageStatus,
  GarageWithCredentials,
} from './types'

export const fetchGarages = () => api.get('admin/garages').json<Garage[]>()

export const fetchGarage = (id: string) => api.get(`admin/garages/${id}`).json<Garage>()

export const createGarage = (payload: CreateGaragePayload) =>
  api.post('admin/garages', { json: payload }).json<GarageWithCredentials>()

export const updateGarage = (id: string, patch: GarageProfilePatch) =>
  api.patch(`admin/garages/${id}`, { json: patch }).json<Garage>()

export const resetGaragePassword = (id: string) =>
  api.post(`admin/garages/${id}/reset-password`).json<GarageCredentials>()

export const setGarageStatus = (id: string, status: GarageStatus) =>
  api.post(`admin/garages/${id}/status`, { json: { status } }).json<Garage>()
