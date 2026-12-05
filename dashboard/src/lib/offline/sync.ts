import { api } from '@/lib/api-client'
import { queryClient } from '@/lib/query-client'
import { useSyncStore } from '@/stores/sync-store'
import { db, type OutboxItem } from './db'

const MAX_ATTEMPTS = 5

/** Queue a write. Use this instead of calling the API for actions that must work offline. */
export async function enqueue(type: string, localId: string, payload: unknown) {
  await db.outbox.add({
    type,
    localId,
    payload,
    status: 'pending',
    attempts: 0,
    createdAt: Date.now(),
  })
  await refreshPendingCount()
  if (navigator.onLine) void flushOutbox()
}

let flushing = false

/**
 * Replay queued writes in order, then upload media whose parent record has synced.
 * Conflict rules are not decided yet (README §5).
 */
export async function flushOutbox() {
  if (flushing || !navigator.onLine) return
  flushing = true
  const { setStatus } = useSyncStore.getState()
  setStatus('syncing')
  try {
    const items = await db.outbox.where('status').equals('pending').sortBy('createdAt')
    for (const item of items) await send(item)
    await uploadMedia()
    // Synced writes change server data (e.g. a new job on the board).
    if (items.length > 0) await queryClient.invalidateQueries()
    setStatus('idle')
  } catch {
    setStatus('error')
  } finally {
    flushing = false
    await refreshPendingCount()
  }
}

async function send(item: OutboxItem) {
  try {
    await api.post(`sync/${item.type}`, { json: item.payload })
    await db.outbox.delete(item.id!)
  } catch (error) {
    const attempts = item.attempts + 1
    await db.outbox.update(item.id!, {
      attempts,
      status: attempts >= MAX_ATTEMPTS ? 'failed' : 'pending',
      lastError: error instanceof Error ? error.message : String(error),
    })
    throw error
  }
}

async function uploadMedia() {
  const queued = await db.media.where('status').equals('queued').toArray()
  for (const media of queued) {
    // Wait until the record it belongs to exists on the server.
    if ((await db.outbox.where('localId').equals(media.ownerLocalId).count()) > 0) continue
    const body = new FormData()
    body.set('ownerLocalId', media.ownerLocalId)
    body.set('angle', media.angle)
    body.set('capturedAt', new Date(media.capturedAt).toISOString())
    body.set('file', media.blob, `${media.ownerLocalId}-${media.angle}.webp`)
    await api.post('media', { body, timeout: 60_000 })
    await db.media.delete(media.id!)
  }
}

async function refreshPendingCount() {
  const [writes, files] = await Promise.all([
    db.outbox.count(),
    db.media.where('status').equals('queued').count(),
  ])
  useSyncStore.getState().setPendingCount(writes + files)
}

/** Start listening for reconnects. Called once from main.tsx. */
export function startSync() {
  window.addEventListener('online', () => void flushOutbox())
  void flushOutbox()
}
