import type { CheckInPhotoAngle } from '@/lib/domain'
import Dexie, { type EntityTable } from 'dexie'

/** A write captured while offline, replayed against the API once back online (M12). */
export interface OutboxItem {
  id?: number
  /** e.g. 'check-in.create' */
  type: string
  /** Client-generated id of the record this write creates; media is linked to it. */
  localId: string
  payload: unknown
  status: 'pending' | 'failed'
  attempts: number
  createdAt: number
  lastError?: string
}

/** A photo/video taken on this device. Uploaded after its parent record has synced. */
export interface LocalMedia {
  id?: number
  /** localId of the check-in / job it belongs to. */
  ownerLocalId: string
  angle: CheckInPhotoAngle | 'extra'
  blob: Blob
  width: number
  height: number
  capturedAt: number
  /** draft: still in an unfinished check-in. queued: waiting for upload. */
  status: 'draft' | 'queued'
}

export const db = new Dexie('secondnest') as Dexie & {
  outbox: EntityTable<OutboxItem, 'id'>
  media: EntityTable<LocalMedia, 'id'>
}

db.version(2).stores({
  outbox: '++id, type, localId, status, createdAt',
  media: '++id, ownerLocalId, status, [ownerLocalId+angle]',
})
