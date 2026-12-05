import { api } from '@/lib/api-client'
import type { Service, ServiceInput } from './types'

export const fetchServices = () => api.get('services').json<Service[]>()

export const createService = (input: ServiceInput) =>
  api.post('services', { json: input }).json<Service>()

export const updateService = (id: string, patch: Partial<ServiceInput>) =>
  api.patch(`services/${encodeURIComponent(id)}`, { json: patch }).json<Service>()

export const deleteService = async (id: string) => {
  await api.delete(`services/${encodeURIComponent(id)}`)
}
