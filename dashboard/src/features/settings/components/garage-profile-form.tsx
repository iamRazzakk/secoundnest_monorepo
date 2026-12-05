import { zodResolver } from '@hookform/resolvers/zod'
import { ImageUp, LoaderCircle, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { compressImage } from '@/lib/media/compress-image'
import { errorMessage } from '@/lib/errors'
import { isHexColor, isLightColor } from '../brand-color'
import { useSaveGarageProfile } from '../hooks'
import {
  garageProfileSchema,
  type GarageProfileFormInput,
  type GarageProfileFormOutput,
} from '../schemas'
import type { GarageProfile } from '../types'
import { Field } from './field'
import { FormActions } from './form-actions'
import { PortalPreview } from './portal-preview'

const MAX_LOGO_BYTES = 5 * 1024 * 1024

const describedBy = (id: string, error?: string, hint = false) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export function GarageProfileForm({ profile }: { profile: GarageProfile }) {
  const save = useSaveGarageProfile()
  const fileRef = useRef<HTMLInputElement>(null)
  const [readingLogo, setReadingLogo] = useState(false)
  const form = useForm<GarageProfileFormInput, unknown, GarageProfileFormOutput>({
    resolver: zodResolver(garageProfileSchema),
    defaultValues: profile,
    mode: 'onTouched',
  })
  const { errors, isDirty } = form.formState
  const [name, logoUrl, brandColor] = useWatch({
    control: form.control,
    name: ['name', 'logoUrl', 'brandColor'],
  })

  const submit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: (saved) => {
        form.reset(saved)
        toast.success('Garage profile saved')
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not save the profile')),
    }),
  )

  async function pickLogo(file: File | undefined) {
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      toast.error('Use a PNG, JPG or WebP image')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast.error('That image is over 5 MB. Try a smaller one.')
      return
    }
    setReadingLogo(true)
    try {
      // Logos show at small sizes only; keep them light for the portal and the mock store.
      const { blob } = await compressImage(file, { maxSize: 256, quality: 0.9 })
      form.setValue('logoUrl', await blobToDataUrl(blob), { shouldDirty: true })
    } catch {
      toast.error('Could not read that image')
    } finally {
      setReadingLogo(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <form onSubmit={submit} noValidate className="pb-20 md:pb-0">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="bg-card space-y-5 rounded-lg border p-4 md:p-6">
          <Field id="garage-name" label="Garage name" error={errors.name?.message}>
            <Input
              id="garage-name"

              aria-invalid={!!errors.name}
              aria-describedby={describedBy('garage-name', errors.name?.message)}
              {...form.register('name')}
            />
          </Field>

          <Field id="garage-address" label="Address" error={errors.address?.message}>
            <Textarea
              id="garage-address"
              rows={3}
              aria-invalid={!!errors.address}
              aria-describedby={describedBy('garage-address', errors.address?.message)}
              {...form.register('address')}
            />
          </Field>

          <div className="space-y-2">
            <p id="garage-logo-label" className="text-sm leading-none font-medium">
              Logo
            </p>
            <div className="flex items-center gap-4">
              <div className="bg-muted grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border">
                {logoUrl ? (
                  <img src={logoUrl} alt="Current logo" className="size-full object-contain" />
                ) : (
                  <ImageUp className="text-muted-foreground size-5" aria-hidden />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  aria-labelledby="garage-logo-label"
                  tabIndex={-1}
                  onChange={(e) => void pickLogo(e.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileRef.current?.click()}
                  disabled={readingLogo}
                >
                  {readingLogo ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
                  {logoUrl ? 'Replace' : 'Upload logo'}
                </Button>
                {logoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => form.setValue('logoUrl', null, { shouldDirty: true })}
                  >
                    <Trash2 /> Remove
                  </Button>
                )}
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              Square PNG or JPG works best. Shown on the customer page and invoices.
            </p>
          </div>

          <Field
            id="garage-color"
            label="Brand colour"
            error={errors.brandColor?.message}
            hint={
              isHexColor(brandColor) && isLightColor(brandColor)
                ? 'Light colour: buttons will use dark text so they stay readable.'
                : 'Used for the header and buttons on the customer page.'
            }
          >
            <div className="flex items-center gap-2">
              <Controller
                control={form.control}
                name="brandColor"
                render={({ field }) => (
                  <>
                    <input
                      type="color"
                      aria-label="Pick brand colour"
                      value={isHexColor(field.value) ? field.value : '#000000'}
                      onChange={(e) => field.onChange(e.target.value)}
                      onBlur={field.onBlur}
                      className="border-input focus-visible:ring-ring/50 h-11 w-14 shrink-0 cursor-pointer rounded-md border bg-transparent p-1 focus-visible:ring-[3px] focus-visible:outline-none"
                    />
                    <Input
                      id="garage-color"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value.trim())}
                      onBlur={field.onBlur}
                      maxLength={7}
                      spellCheck={false}
                      className="h-11 max-w-36 font-mono uppercase"
                      aria-invalid={!!errors.brandColor}
                      aria-describedby={describedBy(
                        'garage-color',
                        errors.brandColor?.message,
                        true,
                      )}
                    />
                  </>
                )}
              />
            </div>
          </Field>

          <Field
            id="garage-advisor"
            label="Advisor contact number"
            hint="Customers reach this number from the “Call advisor” button."
            error={errors.advisorPhone?.message}
          >
            <div className="relative">
              <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-base md:text-sm">
                +91
              </span>
              <Input
                id="garage-advisor"
                type="tel"
                inputMode="numeric"
                className="tabular pl-12"
                aria-invalid={!!errors.advisorPhone}
                aria-describedby={describedBy('garage-advisor', errors.advisorPhone?.message, true)}
                {...form.register('advisorPhone')}
              />
            </div>
          </Field>

          <Field
            id="garage-review"
            label="Google review link"
            hint="Customers are sent here after rating a finished job."
            error={errors.googleReviewUrl?.message}
          >
            <Input
              id="garage-review"
              type="url"
              inputMode="url"
              placeholder="https://g.page/r/…/review"

              aria-invalid={!!errors.googleReviewUrl}
              aria-describedby={describedBy('garage-review', errors.googleReviewUrl?.message, true)}
              {...form.register('googleReviewUrl')}
            />
          </Field>
        </div>

        <div className="lg:sticky lg:top-6">
          <PortalPreview name={name} logoUrl={logoUrl} brandColor={brandColor} />
        </div>
      </div>

      <FormActions dirty={isDirty} pending={save.isPending} onReset={() => form.reset()} />
    </form>
  )
}
