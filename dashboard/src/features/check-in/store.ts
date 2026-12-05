import type { VehicleType } from '@/lib/domain'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const CHECK_IN_STEPS = ['customer', 'vehicle', 'photos', 'review'] as const
export type CheckInStep = (typeof CHECK_IN_STEPS)[number]

export interface CheckInDraft {
  /** Client id for this check-in; links queued writes and photos (M12). */
  localId: string
  step: CheckInStep
  customer: { name: string; phone: string; existingId?: string }
  vehicle: { regNumber: string; type?: VehicleType }
  startedAt: number
}

interface CheckInState {
  draft: CheckInDraft
  goTo: (step: CheckInStep) => void
  setCustomer: (customer: CheckInDraft['customer']) => void
  setVehicle: (vehicle: CheckInDraft['vehicle']) => void
  reset: () => void
}

const newDraft = (): CheckInDraft => ({
  localId: crypto.randomUUID(),
  step: 'customer',
  customer: { name: '', phone: '' },
  vehicle: { regNumber: '' },
  startedAt: Date.now(),
})

/**
 * The in-progress check-in survives reloads, app switches and dead batteries:
 * text lives here (localStorage), photos live in IndexedDB under the same localId.
 */
export const useCheckInStore = create<CheckInState>()(
  persist(
    (set) => ({
      draft: newDraft(),
      goTo: (step) => set((s) => ({ draft: { ...s.draft, step } })),
      setCustomer: (customer) => set((s) => ({ draft: { ...s.draft, customer } })),
      setVehicle: (vehicle) => set((s) => ({ draft: { ...s.draft, vehicle } })),
      reset: () => set({ draft: newDraft() }),
    }),
    { name: 'secondnest-check-in-draft' },
  ),
)
