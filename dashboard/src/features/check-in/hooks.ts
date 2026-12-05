import { CHECK_IN_PHOTO_ANGLES, type CheckInPhotoAngle } from '@/lib/domain'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLiveQuery } from 'dexie-react-hooks'
import { jobKeys } from '@/features/jobs/hooks'
import { compressImage } from '@/lib/media/compress-image'
import { db, type LocalMedia } from '@/lib/offline/db'
import { enqueue } from '@/lib/offline/sync'
import { lookupCustomer } from './api'
import { useCheckInStore } from './store'

export function useCustomerLookup(phone: string) {
  return useQuery({
    queryKey: ['customers', 'lookup', phone],
    queryFn: () => lookupCustomer(phone),
    enabled: /^[6-9]\d{9}$/.test(phone),
    // Lookup is a convenience: when offline, skip it instead of waiting.
    networkMode: 'online',
    staleTime: 5 * 60_000,
  })
}

export type PhotosByAngle = Partial<Record<CheckInPhotoAngle, LocalMedia>>

/** Photos captured for this draft, keyed by angle. Reactive: updates as soon as IndexedDB changes. */
export function useDraftPhotos(localId: string) {
  return useLiveQuery(
    async () => {
      const rows = await db.media.where('ownerLocalId').equals(localId).toArray()
      return Object.fromEntries(rows.map((r) => [r.angle, r])) as PhotosByAngle
    },
    [localId],
    {} as PhotosByAngle,
  )
}

export function useCapturePhoto(localId: string) {
  return useMutation({
    networkMode: 'always',
    mutationFn: async ({ angle, file }: { angle: CheckInPhotoAngle; file: File }) => {
      const { blob, width, height } = await compressImage(file)
      await db.transaction('rw', db.media, async () => {
        await db.media.where({ ownerLocalId: localId, angle }).delete()
        await db.media.add({
          ownerLocalId: localId,
          angle,
          blob,
          width,
          height,
          capturedAt: Date.now(),
          status: 'draft',
        })
      })
    },
  })
}

/**
 * Finish the check-in. Works offline: the record is queued and the photos are
 * marked for upload; the sync worker sends both when the network is back.
 */
export function useSubmitCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const { draft } = useCheckInStore.getState()
      const photos = await db.media.where('ownerLocalId').equals(draft.localId).count()
      if (photos < CHECK_IN_PHOTO_ANGLES.length) throw new Error('All 5 photos are required')

      await db.media.where('ownerLocalId').equals(draft.localId).modify({ status: 'queued' })
      await enqueue('check-in.create', draft.localId, {
        localId: draft.localId,
        customer: { name: draft.customer.name, phone: draft.customer.phone },
        vehicle: draft.vehicle,
        startedAt: new Date(draft.startedAt).toISOString(),
      })
      return draft
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobKeys.all }),
  })
}
