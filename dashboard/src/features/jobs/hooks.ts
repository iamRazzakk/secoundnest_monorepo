import type { JobStage } from '@/lib/domain'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLiveQuery } from 'dexie-react-hooks'
import { compressImage } from '@/lib/media/compress-image'
import { db, type LocalMedia } from '@/lib/offline/db'
import { flushOutbox } from '@/lib/offline/sync'
import { fetchActiveJobs, fetchJob, updateJobStage } from './api'

/** Query-key factory: keeps keys consistent so invalidation never misses. */
export const jobKeys = {
  all: ['jobs'] as const,
  active: () => [...jobKeys.all, 'active'] as const,
  detail: (id: string) => [...jobKeys.all, 'detail', id] as const,
}

export function useActiveJobs() {
  return useQuery({ queryKey: jobKeys.active(), queryFn: fetchActiveJobs })
}

export function useJob(id: string) {
  return useQuery({ queryKey: jobKeys.detail(id), queryFn: () => fetchJob(id) })
}

export function useUpdateJobStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: JobStage }) => updateJobStage(id, stage),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobKeys.all }),
  })
}

/** Largest video kept on the phone for upload. Longer clips should be trimmed first. */
export const MAX_VIDEO_MB = 50

/** Part/work media captured on this phone that has not been uploaded yet (M5, M12). */
export function useLocalJobMedia(jobId: string) {
  return useLiveQuery(
    () => db.media.where({ ownerLocalId: jobId, angle: 'extra' }).sortBy('capturedAt'),
    [jobId],
    [] as LocalMedia[],
  )
}

/**
 * Save a part/work photo or video on the phone first, then let the sync worker upload it.
 * Works offline: the file waits in IndexedDB with status "queued" until the network is back.
 */
export function useAddJobMedia(jobId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (file: File) => {
      const isVideo = file.type.startsWith('video/')
      if (isVideo && file.size > MAX_VIDEO_MB * 1024 * 1024) {
        throw new Error(`Videos must be under ${MAX_VIDEO_MB} MB. Record a shorter clip.`)
      }
      const { blob, width, height } = isVideo
        ? { blob: file as Blob, width: 0, height: 0 }
        : await compressImage(file)
      await db.media.add({
        ownerLocalId: jobId,
        angle: 'extra',
        blob,
        width,
        height,
        capturedAt: Date.now(),
        status: 'queued',
      })
      return isVideo ? 'video' : 'photo'
    },
    onSuccess: () => {
      if (!navigator.onLine) return
      // Upload right away; once it lands the server list has the file.
      void flushOutbox().then(() =>
        queryClient.invalidateQueries({ queryKey: jobKeys.detail(jobId) }),
      )
    },
  })
}
