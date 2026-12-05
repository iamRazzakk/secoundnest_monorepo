import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createService, deleteService, fetchServices, updateService } from './api'
import type { Service, ServiceInput } from './types'

export const serviceKeys = {
  all: ['services'] as const,
  list: () => [...serviceKeys.all, 'list'] as const,
}

export function useServices() {
  return useQuery({ queryKey: serviceKeys.list(), queryFn: fetchServices })
}

export function useCreateService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ServiceInput) => createService(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  })
}

/**
 * Edit a service. Optimistic: the list (and the active switch) updates immediately
 * and rolls back if the server refuses.
 */
export function useUpdateService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ServiceInput> }) =>
      updateService(id, patch),
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: serviceKeys.list() })
      const previous = queryClient.getQueryData<Service[]>(serviceKeys.list())
      queryClient.setQueryData<Service[]>(serviceKeys.list(), (rows) =>
        rows?.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      )
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(serviceKeys.list(), context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  })
}

export function useDeleteService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteService(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Service[]>(serviceKeys.list(), (rows) =>
        rows?.filter((s) => s.id !== id),
      )
      return queryClient.invalidateQueries({ queryKey: serviceKeys.all })
    },
  })
}
