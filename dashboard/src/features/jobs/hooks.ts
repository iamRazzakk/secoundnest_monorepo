import type { JobStage } from '@/lib/domain'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchActiveJobs, updateJobStage } from './api'

/** Query-key factory: keeps keys consistent so invalidation never misses. */
export const jobKeys = {
  all: ['jobs'] as const,
  active: () => [...jobKeys.all, 'active'] as const,
}

export function useActiveJobs() {
  return useQuery({ queryKey: jobKeys.active(), queryFn: fetchActiveJobs })
}

export function useUpdateJobStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: JobStage }) => updateJobStage(id, stage),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobKeys.all }),
  })
}
