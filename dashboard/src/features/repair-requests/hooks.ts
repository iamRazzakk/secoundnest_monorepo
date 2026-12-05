import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { estimateKeys } from '@/features/estimates/hooks'
import type { LineItemPayload } from '@/features/estimates/types'
import {
  addToJob,
  fetchRepairRequest,
  fetchRepairRequests,
  markRepairRequestSeen,
  sendQuotation,
  simulateBuyNow,
} from './api'

/** Query-key factory: keeps keys consistent so invalidation never misses. */
export const repairRequestKeys = {
  all: ['repair-requests'] as const,
  list: () => [...repairRequestKeys.all, 'list'] as const,
  detail: (id: string) => [...repairRequestKeys.all, 'detail', id] as const,
}

export const useRepairRequests = () =>
  useQuery({ queryKey: repairRequestKeys.list(), queryFn: fetchRepairRequests })

export const useRepairRequest = (id: string) =>
  useQuery({
    queryKey: repairRequestKeys.detail(id),
    queryFn: () => fetchRepairRequest(id),
    enabled: !!id,
  })

function useInvalidate() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: repairRequestKeys.all })
}

export function useMarkSeen(id: string) {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: () => markRepairRequestSeen(id), onSuccess: invalidate })
}

export function useSendQuotation(id: string) {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (items: LineItemPayload[]) => sendQuotation(id, items),
    onSuccess: invalidate,
  })
}

export function useSimulateBuyNow(id: string) {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: () => simulateBuyNow(id), onSuccess: invalidate })
}

export function useAddToJob(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => addToJob(id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: repairRequestKeys.all }),
        queryClient.invalidateQueries({ queryKey: estimateKeys.all }),
      ]),
  })
}
