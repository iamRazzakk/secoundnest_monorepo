import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { db } from '@/lib/offline/db'
import { CheckInDone } from '../components/check-in-done'
import { CheckInProgress } from '../components/check-in-progress'
import { CustomerStep } from '../components/customer-step'
import { PhotosStep } from '../components/photos-step'
import { ReviewStep } from '../components/review-step'
import { VehicleStep } from '../components/vehicle-step'
import { useCheckInStore, type CheckInDraft } from '../store'

/** M5: vehicle check-in. Rendered inside FocusLayout (no app navigation, one task). */
export default function CheckInPage() {
  const { draft, reset } = useCheckInStore()
  const [completed, setCompleted] = useState<CheckInDraft>()

  if (completed) {
    return <CheckInDone draft={completed} onNew={() => setCompleted(undefined)} />
  }

  const onDone = (submitted: CheckInDraft) => {
    setCompleted(submitted)
    reset()
  }

  const startOver = async () => {
    await db.media.where({ ownerLocalId: draft.localId }).delete()
    reset()
  }

  const dirty = draft.step !== 'customer' || draft.customer.phone !== ''

  return (
    <>
      <div className="mb-6 flex items-end gap-3">
        <div className="flex-1">
          <CheckInProgress step={draft.step} />
        </div>
        {dirty && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground -mb-1"
            onClick={startOver}
          >
            <RotateCcw /> Start over
          </Button>
        )}
      </div>
      {/* key: remount the step (and its form) whenever the step changes */}
      <div
        key={draft.step}
        className="animate-in fade-in slide-in-from-right-2 pb-28 duration-300 md:pb-0"
      >
        {draft.step === 'customer' && <CustomerStep />}
        {draft.step === 'vehicle' && <VehicleStep />}
        {draft.step === 'photos' && <PhotosStep />}
        {draft.step === 'review' && <ReviewStep onDone={onDone} />}
      </div>
    </>
  )
}
