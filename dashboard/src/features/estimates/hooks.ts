import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import {
  createEstimate,
  fetchEstimate,
  fetchEstimates,
  sendEstimate,
  simulateDecisions,
  updateEstimate,
} from './api'
import { emptyLineItem, lineItemsFormSchema, toLineItemInput } from './schemas'
import type { ApprovalDecision, CreateEstimatePayload, LineItem, LineItemPayload } from './types'

/** Query-key factory: keeps keys consistent so invalidation never misses. */
export const estimateKeys = {
  all: ['estimates'] as const,
  list: () => [...estimateKeys.all, 'list'] as const,
  detail: (id: string) => [...estimateKeys.all, 'detail', id] as const,
}

export const useEstimates = () =>
  useQuery({ queryKey: estimateKeys.list(), queryFn: fetchEstimates })

export const useEstimate = (id: string) =>
  useQuery({ queryKey: estimateKeys.detail(id), queryFn: () => fetchEstimate(id), enabled: !!id })

function useInvalidateEstimates() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: estimateKeys.all })
}

export function useCreateEstimate() {
  const invalidate = useInvalidateEstimates()
  return useMutation({
    mutationFn: (payload: CreateEstimatePayload) => createEstimate(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateEstimate(id: string) {
  const invalidate = useInvalidateEstimates()
  return useMutation({
    mutationFn: ({ items, send }: { items: LineItemPayload[]; send?: boolean }) =>
      updateEstimate(id, items, send),
    onSuccess: invalidate,
  })
}

export function useSendEstimate(id: string) {
  const invalidate = useInvalidateEstimates()
  return useMutation({ mutationFn: () => sendEstimate(id), onSuccess: invalidate })
}

export function useSimulateDecisions(id: string) {
  const invalidate = useInvalidateEstimates()
  return useMutation({
    mutationFn: (decisions: Record<string, ApprovalDecision>) => simulateDecisions(id, decisions),
    onSuccess: invalidate,
  })
}

/** Line-item form shared by the estimate builder and the repair-request quotation. */
export function useLineItemsForm(initial?: LineItem[]) {
  return useForm({
    resolver: zodResolver(lineItemsFormSchema),
    defaultValues: {
      items: initial?.length ? initial.map(toLineItemInput) : [emptyLineItem('part')],
    },
    mode: 'onTouched',
  })
}

export type LineItemsForm = ReturnType<typeof useLineItemsForm>
