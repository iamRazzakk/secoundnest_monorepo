import { create } from 'zustand'

export type SyncStatus = 'idle' | 'syncing' | 'error'

interface SyncState {
  status: SyncStatus
  pendingCount: number
  setStatus: (status: SyncStatus) => void
  setPendingCount: (count: number) => void
}

/** UI-facing sync state (M12). The queue itself lives in IndexedDB, see lib/offline. */
export const useSyncStore = create<SyncState>()((set) => ({
  status: 'idle',
  pendingCount: 0,
  setStatus: (status) => set({ status }),
  setPendingCount: (pendingCount) => set({ pendingCount }),
}))
