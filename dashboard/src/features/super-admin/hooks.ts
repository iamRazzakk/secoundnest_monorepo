import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createGarage,
  fetchGarage,
  fetchGarages,
  resetGaragePassword,
  setGarageStatus,
  updateGarage,
} from './api'
import type { GarageProfilePatch, GarageStatus } from './types'

export const garageKeys = {
  all: ['admin', 'garages'] as const,
  list: () => [...garageKeys.all, 'list'] as const,
  detail: (id: string) => [...garageKeys.all, 'detail', id] as const,
}

export const useGarages = () => useQuery({ queryKey: garageKeys.list(), queryFn: fetchGarages })

export const useGarage = (id: string) =>
  useQuery({ queryKey: garageKeys.detail(id), queryFn: () => fetchGarage(id) })

export function useCreateGarage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createGarage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: garageKeys.all }),
  })
}

export function useUpdateGarage(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (patch: GarageProfilePatch) => updateGarage(id, patch),
    onSuccess: (garage) => {
      queryClient.setQueryData(garageKeys.detail(id), garage)
      return queryClient.invalidateQueries({ queryKey: garageKeys.list() })
    },
  })
}

export function useResetGaragePassword(id: string) {
  return useMutation({ mutationFn: () => resetGaragePassword(id) })
}

export function useSetGarageStatus(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: GarageStatus) => setGarageStatus(id, status),
    onSuccess: (garage) => {
      queryClient.setQueryData(garageKeys.detail(id), garage)
      return queryClient.invalidateQueries({ queryKey: garageKeys.list() })
    },
  })
}
