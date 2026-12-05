import type { JobStage } from '@/lib/domain'
import { api } from '@/lib/api-client'
import type { Job } from './types'

export function fetchActiveJobs() {
  return api.get('jobs', { searchParams: { active: true } }).json<Job[]>()
}

export function updateJobStage(id: string, stage: JobStage) {
  return api.patch(`jobs/${id}/stage`, { json: { stage } }).json<Job>()
}
