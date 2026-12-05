import { CHECK_IN_PHOTO_ANGLES, CHECK_IN_PHOTO_GUIDE, type CheckInPhotoAngle } from '@/lib/domain'
import { ArrowLeft, ArrowRight, Camera, Check, LoaderCircle, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCapturePhoto, useDraftPhotos } from '../hooks'
import { useCheckInStore } from '../store'
import { PhotoThumb } from './photo-thumb'
import { StepHeading } from './step-heading'

/**
 * Step 3: guided 5-angle walk-around (M5). Uses the phone's native camera
 * (`capture="environment"`): fastest to open, works in every mobile browser and offline.
 * After each shot the flow moves to the next missing angle on its own.
 */
export function PhotosStep() {
  const { draft, goTo } = useCheckInStore()
  const photos = useDraftPhotos(draft.localId)
  const capture = useCapturePhoto(draft.localId)
  const inputRef = useRef<HTMLInputElement>(null)

  const firstMissing = CHECK_IN_PHOTO_ANGLES.find((a) => !photos[a])
  const [selected, setSelected] = useState<CheckInPhotoAngle>(firstMissing ?? 'front')
  const done = CHECK_IN_PHOTO_ANGLES.filter((a) => photos[a]).length
  const complete = done === CHECK_IN_PHOTO_ANGLES.length
  const guide = CHECK_IN_PHOTO_GUIDE[selected]
  const current = photos[selected]

  const onFile = (file: File | undefined) => {
    if (!file) return
    capture.mutate(
      { angle: selected, file },
      {
        onSuccess: () => {
          const next = CHECK_IN_PHOTO_ANGLES.find((a) => a !== selected && !photos[a])
          if (next) setSelected(next)
        },
        onError: () => toast.error('Could not save that photo. Please try again.'),
      },
    )
  }

  return (
    <div>
      <StepHeading
        title="Walk-around photos"
        description={`${done} of ${CHECK_IN_PHOTO_ANGLES.length} taken. These are shared with the customer.`}
      />

      {/* Current angle */}
      <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-2xl border">
        {current ? (
          <PhotoThumb media={current} alt={guide.label} />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="border-foreground/15 flex size-full flex-col items-center justify-center gap-3 border-2 border-dashed p-6 text-center"
          >
            <span className="bg-background grid size-14 place-items-center rounded-full shadow-sm">
              <Camera className="text-primary size-6" />
            </span>
            <span className="text-base font-medium">{guide.label}</span>
            <span className="text-muted-foreground max-w-xs text-sm text-pretty">{guide.hint}</span>
          </button>
        )}
        {capture.isPending && (
          <div className="bg-background/60 absolute inset-0 grid place-items-center backdrop-blur-sm">
            <LoaderCircle className="text-primary size-8 animate-spin" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {CHECK_IN_PHOTO_ANGLES.indexOf(selected) + 1}/5 · {guide.label}
        </span>
        {current && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="absolute right-3 bottom-3 shadow-md"
            onClick={() => inputRef.current?.click()}
          >
            <RotateCcw /> Retake
          </Button>
        )}
      </div>

      {/* Angle strip */}
      <div className="mt-3 grid grid-cols-5 gap-2" role="tablist" aria-label="Photo angles">
        {CHECK_IN_PHOTO_ANGLES.map((angle, i) => {
          const media = photos[angle]
          return (
            <button
              key={angle}
              type="button"
              role="tab"
              aria-selected={selected === angle}
              aria-label={`${CHECK_IN_PHOTO_GUIDE[angle].label}${media ? ', taken' : ''}`}
              onClick={() => setSelected(angle)}
              className={cn(
                'bg-muted text-muted-foreground relative aspect-square overflow-hidden rounded-lg border text-xs transition-all',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                selected === angle && 'ring-primary ring-offset-background ring-2 ring-offset-2',
              )}
            >
              {media ? (
                <>
                  <PhotoThumb media={media} alt="" />
                  <span className="bg-success absolute right-1 bottom-1 grid size-4 place-items-center rounded-full text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                </>
              ) : (
                <span className="grid size-full place-items-center font-medium">{i + 1}</span>
              )}
            </button>
          )
        })}
      </div>
      <p className="text-muted-foreground mt-2 text-center text-xs">
        Photos are saved on this phone first, so you can keep going without signal.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      <StickyFooter>
        <Button
          type="button"
          variant="outline"
          size="xl"
          onClick={() => goTo('vehicle')}
          aria-label="Back"
        >
          <ArrowLeft />
        </Button>
        {complete ? (
          <Button type="button" size="xl" className="flex-1" onClick={() => goTo('review')}>
            Review check-in <ArrowRight />
          </Button>
        ) : (
          <Button
            type="button"
            size="xl"
            className="flex-1"
            disabled={capture.isPending}
            onClick={() => inputRef.current?.click()}
          >
            <Camera />{' '}
            {current
              ? `Retake ${guide.label.toLowerCase()}`
              : `Take ${guide.label.toLowerCase()} photo`}
          </Button>
        )}
      </StickyFooter>
    </div>
  )
}
