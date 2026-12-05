import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { estimateKeys } from '@/features/estimates/hooks'
import {
  createInvoiceFromEstimate,
  fetchInvoice,
  fetchInvoices,
  fetchInvoiceSummary,
  markPaidCash,
  sendPaymentLink,
} from './api'

/** Query-key factory: keeps keys consistent so invalidation never misses. */
export const invoiceKeys = {
  all: ['invoices'] as const,
  list: () => [...invoiceKeys.all, 'list'] as const,
  summary: () => [...invoiceKeys.all, 'summary'] as const,
  detail: (id: string) => [...invoiceKeys.all, 'detail', id] as const,
}

export const useInvoices = () => useQuery({ queryKey: invoiceKeys.list(), queryFn: fetchInvoices })

export const useInvoiceSummary = () =>
  useQuery({ queryKey: invoiceKeys.summary(), queryFn: fetchInvoiceSummary })

export const useInvoice = (id: string) =>
  useQuery({ queryKey: invoiceKeys.detail(id), queryFn: () => fetchInvoice(id), enabled: !!id })

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (estimateId: string) => createInvoiceFromEstimate(estimateId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: invoiceKeys.all }),
        queryClient.invalidateQueries({ queryKey: estimateKeys.all }),
      ]),
  })
}

export function useSendPaymentLink(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => sendPaymentLink(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invoiceKeys.all }),
  })
}

export function useMarkPaidCash(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => markPaidCash(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invoiceKeys.all }),
  })
}
