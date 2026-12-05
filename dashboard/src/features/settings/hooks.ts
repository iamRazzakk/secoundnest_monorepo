import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchBilling,
  fetchGarageProfile,
  fetchNotifications,
  fetchStaff,
  inviteStaff,
  saveBilling,
  saveGarageProfile,
  saveNotifications,
  updateStaff,
} from './api'
import type { StaffInvite, StaffMember } from './types'

export const settingsKeys = {
  all: ['settings'] as const,
  garage: () => [...settingsKeys.all, 'garage'] as const,
  billing: () => [...settingsKeys.all, 'billing'] as const,
  notifications: () => [...settingsKeys.all, 'notifications'] as const,
  staff: () => [...settingsKeys.all, 'staff'] as const,
}

export const useGarageProfile = () =>
  useQuery({ queryKey: settingsKeys.garage(), queryFn: fetchGarageProfile })

export function useSaveGarageProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveGarageProfile,
    onSuccess: (data) => queryClient.setQueryData(settingsKeys.garage(), data),
  })
}

export const useBilling = () =>
  useQuery({ queryKey: settingsKeys.billing(), queryFn: fetchBilling })

export function useSaveBilling() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveBilling,
    onSuccess: (data) => queryClient.setQueryData(settingsKeys.billing(), data),
  })
}

export const useNotifications = () =>
  useQuery({ queryKey: settingsKeys.notifications(), queryFn: fetchNotifications })

export function useSaveNotifications() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveNotifications,
    onSuccess: (data) => queryClient.setQueryData(settingsKeys.notifications(), data),
  })
}

export const useStaff = () => useQuery({ queryKey: settingsKeys.staff(), queryFn: fetchStaff })

export function useInviteStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: StaffInvite) => inviteStaff(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: settingsKeys.staff() }),
  })
}

export function useUpdateStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string
      patch: Partial<Pick<StaffMember, 'role' | 'status'>>
    }) => updateStaff(id, patch),
    onSuccess: (member) => {
      queryClient.setQueryData<StaffMember[]>(settingsKeys.staff(), (rows) =>
        rows?.map((s) => (s.id === member.id ? member : s)),
      )
      return queryClient.invalidateQueries({ queryKey: settingsKeys.staff() })
    },
  })
}
