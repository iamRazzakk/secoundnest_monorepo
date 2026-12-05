import type { CustomerInput, VehicleInput } from '@/lib/domain'
import { api } from '@/lib/api-client'
import type { CustomerDetail, CustomerSummary, Vehicle } from './types'

export const fetchCustomers = () => api.get('customers').json<CustomerSummary[]>()

export const fetchCustomer = (id: string) =>
  api.get(`customers/${encodeURIComponent(id)}`, { retry: 0 }).json<CustomerDetail>()

export const createCustomer = (input: CustomerInput) =>
  api.post('customers', { json: input }).json<CustomerSummary>()

export const updateCustomer = (id: string, input: Partial<CustomerInput>) =>
  api.patch(`customers/${encodeURIComponent(id)}`, { json: input }).json<CustomerDetail>()

export const addVehicle = (customerId: string, input: VehicleInput) =>
  api.post(`customers/${encodeURIComponent(customerId)}/vehicles`, { json: input }).json<Vehicle>()
