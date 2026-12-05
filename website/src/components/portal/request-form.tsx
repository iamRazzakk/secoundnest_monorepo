'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Disc3, ImagePlus, LoaderCircle, PaintBucket, Wrench, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { createRepairRequest } from '@/app/j/[token]/actions'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { useOnline } from '@/hooks/use-online'
import { compressImage } from '@/lib/image-compress'
import {
  REPAIR_REQUEST_CATEGORIES,
  REPAIR_REQUEST_CATEGORY_LABELS,
  type RepairRequestCategory,
} from '@/lib/domain/job'
import { cn } from '@/lib/utils'

const ICONS: Record<RepairRequestCategory, typeof Wrench> = {
  denting_painting: PaintBucket,
  mechanical: Wrench,
  electrical: Zap,
  tyre: Disc3,
}

const MAX_PHOTOS = 5

const schema = z.object({
  category: z.enum(REPAIR_REQUEST_CATEGORIES, { error: 'Choose what kind of repair it is' }),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the problem in a few words (at least 10 characters)')
    .max(1000),
  photos: z
    .array(z.instanceof(File))
    .min(1, 'Add at least one photo')
    .max(MAX_PHOTOS, `Add up to ${MAX_PHOTOS} photos`),
})
type FormValues = z.infer<typeof schema>

interface Preview {
  file: File
  url: string
}

/** M10 request form: category, 1-5 photos (compressed in the browser), description. */
export function RequestForm({ token }: { token: string }) {
  const online = useOnline()
  const [previews, setPreviews] = useState<Preview[]>([])
  const [processing, setProcessing] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', photos: [] },
  })
  const { errors } = form.formState

  // Release preview object URLs when they go away.
  const previewsRef = useRef<Preview[]>([])
  useEffect(() => {
    previewsRef.current = previews
  }, [previews])
  useEffect(() => () => previewsRef.current.forEach((p) => URL.revokeObjectURL(p.url)), [])

  const mutation = useActionMutation((fd: FormData) => createRepairRequest(token, fd), {
    onSuccess: () => {
      toast.success('Request sent', { description: 'Your advisor will reply with a quote.' })
      previews.forEach((p) => URL.revokeObjectURL(p.url))
      setPreviews([])
      form.reset({ description: '', photos: [] })
    },
    onError: (e) => toast.error(e.message),
  })

  async function addFiles(list: FileList | null) {
    if (!list?.length) return
    const room = MAX_PHOTOS - previews.length
    const files = Array.from(list).filter((f) => f.type.startsWith('image/'))
    if (files.length > room)
      toast.info(`Only ${MAX_PHOTOS} photos per request. Extra photos were skipped.`)
    setProcessing(true)
    try {
      const compressed = await Promise.all(files.slice(0, room).map((f) => compressImage(f)))
      const next = [
        ...previews,
        ...compressed.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ]
      setPreviews(next)
      form.setValue(
        'photos',
        next.map((p) => p.file),
        { shouldValidate: true },
      )
    } catch {
      toast.error("One of the photos couldn't be read. Try another photo.")
    } finally {
      setProcessing(false)
    }
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(previews[index].url)
    const next = previews.filter((_, i) => i !== index)
    setPreviews(next)
    form.setValue(
      'photos',
      next.map((p) => p.file),
      { shouldValidate: form.formState.isSubmitted },
    )
  }

  const onSubmit = form.handleSubmit((values) => {
    const fd = new FormData()
    fd.set('category', values.category)
    fd.set('description', values.description)
    values.photos.forEach((p) => fd.append('photos', p))
    mutation.mutate(fd)
  })

  return (
    <form onSubmit={onSubmit} noValidate className="bg-card space-y-6 rounded-lg border p-4">
      <Controller
        control={form.control}
        name="category"
        render={({ field }) => (
          <fieldset aria-describedby={errors.category ? 'category-error' : undefined}>
            <legend className="mb-2 text-sm font-medium">What needs attention?</legend>
            <div role="radiogroup" className="grid grid-cols-2 gap-2">
              {REPAIR_REQUEST_CATEGORIES.map((c) => {
                const Icon = ICONS[c]
                const checked = field.value === c
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => field.onChange(c)}
                    className={cn(
                      'focus-visible:ring-ring/50 flex min-h-20 flex-col items-start justify-between gap-2 rounded-lg border p-3 text-left text-sm font-medium outline-none focus-visible:ring-[3px]',
                      checked
                        ? 'border-primary bg-primary/5 ring-primary ring-1'
                        : 'hover:bg-accent',
                    )}
                  >
                    <Icon
                      className={cn('size-5', checked ? 'text-primary' : 'text-muted-foreground')}
                      aria-hidden
                    />
                    {REPAIR_REQUEST_CATEGORY_LABELS[c]}
                  </button>
                )
              })}
            </div>
            {errors.category && (
              <p id="category-error" className="text-destructive mt-2 text-sm">
                {errors.category.message}
              </p>
            )}
          </fieldset>
        )}
      />

      <div>
        <p id="photos-label" className="text-sm font-medium">
          Photos <span className="text-muted-foreground font-normal">(1 to {MAX_PHOTOS})</span>
        </p>
        <p className="text-muted-foreground text-sm">
          Close-ups help the advisor quote accurately.
        </p>
        {previews.length > 0 && (
          <ul aria-labelledby="photos-label" className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {previews.map((p, i) => (
              <li key={p.url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img
                  src={p.url}
                  alt={`Photo ${i + 1}`}
                  className="aspect-square w-full rounded-md object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute -top-2 -right-2 grid size-8 place-items-center rounded-full bg-black/75 text-white outline-none focus-visible:ring-[3px] focus-visible:ring-white/70"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {previews.length < MAX_PHOTOS && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="xl"
              disabled={processing}
              onClick={() => cameraRef.current?.click()}
            >
              {processing ? (
                <LoaderCircle className="animate-spin" aria-hidden />
              ) : (
                <Camera aria-hidden />
              )}
              Take photo
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xl"
              disabled={processing}
              onClick={() => galleryRef.current?.click()}
            >
              <ImagePlus aria-hidden /> From gallery
            </Button>
          </div>
        )}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
        {errors.photos && <p className="text-destructive mt-2 text-sm">{errors.photos.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="request-description">Describe the problem</Label>
        <Textarea
          id="request-description"
          rows={4}
          className="text-base"
          placeholder="For example: scratch and small dent on the rear left door"
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'description-error' : undefined}
          {...form.register('description')}
        />
        {errors.description && (
          <p id="description-error" className="text-destructive text-sm">
            {errors.description.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="xl"
        className="w-full"
        disabled={mutation.isPending || processing || !online}
      >
        {mutation.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
        {mutation.isPending ? 'Sending...' : 'Ask for Quote'}
      </Button>
      {!online && (
        <p className="text-muted-foreground -mt-3 text-center text-sm">
          You&apos;re offline. Connect to send your request.
        </p>
      )}
    </form>
  )
}
