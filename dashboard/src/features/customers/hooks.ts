import type { CustomerInput, VehicleInput } from '@/lib/domain'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isNotFound } from '@/lib/errors'
import { addVehicle, createCustomer, fetchCustomer, fetchCustomers, updateCustomer } from './api'

/** Query-key factory. Check-in's lookup lives under ['customers', 'lookup', phone]. */
export const customerKeys = {
  all: ['customers'] as const,
  list: () => [...customerKeys.all, 'list'] as const,
  detail: (id: string) => [...customerKeys.all, 'detail', id] as const,
}

export function useCustomers() {
  return useQuery({ queryKey: customerKeys.list(), queryFn: fetchCustomers })
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => fetchCustomer(id),
    retry: (count, error) => !isNotFound(error) && count < 2,
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CustomerInput) => createCustomer(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  })
}

export function useUpdateCustomer(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Partial<CustomerInput>) => updateCustomer(id, input),
    onSuccess: (customer) => {
      queryClient.setQueryData(customerKeys.detail(id), customer)
      return queryClient.invalidateQueries({ queryKey: customerKeys.all })
    },
  })
}

export function useAddVehicle(customerId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: VehicleInput) => addVehicle(customerId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  })
}
