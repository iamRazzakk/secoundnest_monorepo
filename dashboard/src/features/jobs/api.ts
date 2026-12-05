import type { JobStage } from '@/lib/domain'
import { api } from '@/lib/api-client'
import type { Job, JobDetail } from './types'

export function fetchActiveJobs() {
  return api.get('jobs', { searchParams: { active: true } }).json<Job[]>()
}

export function fetchJob(id: string) {
  return api.get(`jobs/${id}`).json<JobDetail>()
}

export function updateJobStage(id: string, stage: JobStage) {
  return api.patch(`jobs/${id}/stage`, { json: { stage } }).json<Job>()
}
