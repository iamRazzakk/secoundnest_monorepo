import { CHECK_IN_PHOTO_ANGLES, CHECK_IN_PHOTO_GUIDE, VEHICLE_TYPE_LABELS } from '@/lib/domain'
import { ArrowLeft, CloudOff, LoaderCircle, Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { RegPlate } from '@/components/shared/reg-plate'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { useDraftPhotos, useSubmitCheckIn } from '../hooks'
import { useCheckInStore, type CheckInDraft } from '../store'
import { PhotoThumb } from './photo-thumb'
import { StepHeading } from './step-heading'

/** Step 4: one last look, then submit. Submitting never waits for the network. */
export function ReviewStep({ onDone }: { onDone: (draft: CheckInDraft) => void }) {
  const { draft, goTo } = useCheckInStore()
  const photos = useDraftPhotos(draft.localId)
  const submit = useSubmitCheckIn()
  const online = useOnlineStatus()
  const { customer, vehicle } = draft

  const complete = () =>
    submit.mutate(undefined, {
      onSuccess: onDone,
      onError: (e) => toast.error(e.message),
    })

  return (
    <div>
      <StepHeading
        title="Review and check in"
        description="Make sure everything matches the car in front of you."
      />

      {!online && (
        <div className="border-warning/30 bg-warning/10 mb-4 flex gap-3 rounded-lg border p-3 text-sm">
          <CloudOff className="text-warning mt-0.5 size-4 shrink-0" />
          <p>
            You're offline. The check-in will be saved on this phone and sent automatically when
            you're back online.
          </p>
        </div>
      )}

      <div className="bg-card divide-y rounded-lg border">
        <Section title="Customer" onEdit={() => goTo('customer')}>
          <p className="font-medium">{customer.name}</p>
          <p className="text-muted-foreground tabular text-sm">+91 {customer.phone}</p>
        </Section>
        <Section title="Vehicle" onEdit={() => goTo('vehicle')}>
          <div className="flex items-center gap-3">
            <RegPlate value={vehicle.regNumber} />
            {vehicle.type && (
              <span className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <VehicleTypeIcon type={vehicle.type} className="size-4" />
                {VEHICLE_TYPE_LABELS[vehicle.type]}
              </span>
            )}
          </div>
        </Section>
        <Section title="Photos" onEdit={() => goTo('photos')}>
          <div className="grid grid-cols-5 gap-1.5">
            {CHECK_IN_PHOTO_ANGLES.map((a) => (
              <div key={a} className="bg-muted aspect-square overflow-hidden rounded-md">
                <PhotoThumb media={photos[a]} alt={CHECK_IN_PHOTO_GUIDE[a].label} />
              </div>
            ))}
          </div>
        </Section>
      </div>

      <StickyFooter>
        <Button
          type="button"
          variant="outline"
          size="xl"
          onClick={() => goTo('photos')}
          aria-label="Back"
        >
          <ArrowLeft />
        </Button>
        <Button
          type="button"
          size="xl"
          className="flex-1"
          onClick={complete}
          disabled={submit.isPending}
        >
          {submit.isPending && <LoaderCircle className="animate-spin" />}
          Complete check-in
        </Button>
      </StickyFooter>
    </div>
  )
}

function Section({
  title,
  onEdit,
  children,
}: {
  title: string
  onEdit: () => void
  children: ReactNode
}) {
  return (
    <section className="flex items-start justify-between gap-4 p-4">
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {title}
        </h2>
        {children}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onEdit}
        aria-label={`Edit ${title.toLowerCase()}`}
      >
        <Pencil />
      </Button>
    </section>
  )
}
