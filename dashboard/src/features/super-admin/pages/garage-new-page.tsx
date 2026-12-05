import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { Button } from '@/components/ui/button'
import { href, paths } from '@/config/routes'
import { errorMessage } from '@/lib/errors'
import { CredentialsPanel } from '../components/credentials-panel'
import { GarageProfileFields } from '../components/garage-profile-fields'
import { QuotaPicker } from '../components/quota-picker'
import { useCreateGarage } from '../hooks'
import { createGarageSchema, type CreateGarageInput } from '../schemas'
import type { GarageWithCredentials } from '../types'

const emptyForm: CreateGarageInput = {
  name: '',
  city: '',
  address: '',
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
  gstin: '',
  quota: '10',
  customGb: '',
}

/** M1: onboard a garage. On success the owner's login is shown once. */
export default function GarageNewPage() {
  const [created, setCreated] = useState<GarageWithCredentials | null>(null)

  if (created) return <Created result={created} onAnother={() => setCreated(null)} />
  return <NewGarageForm onCreated={setCreated} />
}

function NewGarageForm({ onCreated }: { onCreated: (r: GarageWithCredentials) => void }) {
  const create = useCreateGarage()
  const form = useForm({
    resolver: zodResolver(createGarageSchema),
    defaultValues: emptyForm,
    mode: 'onTouched',
  })
  const quota = useWatch({ control: form.control, name: 'quota' })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: (result) => {
        toast.success(`${result.garage.name} added`)
        onCreated(result)
      },
      onError: (error) => toast.error(errorMessage(error, 'Could not add the garage.')),
    }),
  )

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <Link
        to={paths.admin.garages}
        className="text-muted-foreground hover:text-foreground mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm md:min-h-0"
      >
        <ArrowLeft className="size-4" /> Garages
      </Link>
      <PageHeader
        title="Add garage"
        description="Creates the garage and its owner login. You'll see the password once."
      />

      <div className="space-y-8">
        <section aria-labelledby="profile-heading" className="space-y-4">
          <h2 id="profile-heading" className="text-base font-semibold">
            Garage and owner
          </h2>
          <GarageProfileFields
            idPrefix="new"
            register={(name) => form.register(name)}
            errors={errors}
          />
        </section>

        <section aria-label="Storage" className="space-y-2">
          <QuotaPicker
            idPrefix="new"
            quota={quota}
            onQuotaChange={(v) => form.setValue('quota', v, { shouldValidate: true })}
            customGbProps={form.register('customGb')}
            error={errors.customGb?.message}
          />
          <p className="text-muted-foreground text-sm">
            Photos and videos are compressed before upload. 10 GB suits most single-branch garages.
          </p>
        </section>
      </div>

      <div className="h-12 md:hidden" aria-hidden />
      <StickyFooter>
        <Button type="submit" size="xl" className="flex-1 md:flex-none" disabled={create.isPending}>
          {create.isPending ? <LoaderCircle className="animate-spin" /> : <Check />}
          {create.isPending ? 'Creating…' : 'Create garage'}
        </Button>
      </StickyFooter>
    </form>
  )
}

function Created({ result, onAnother }: { result: GarageWithCredentials; onAnother: () => void }) {
  return (
    <div className="max-w-xl">
      <PageHeader
        title={`${result.garage.name} is ready`}
        description="Share these login details with the owner so they can sign in."
      />
      <CredentialsPanel credentials={result.credentials} />
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="xl">
          <Link to={href.garage(result.garage.id)}>
            Open garage <ArrowRight />
          </Link>
        </Button>
        <Button size="xl" variant="outline" onClick={onAnother}>
          <Plus /> Add another
        </Button>
      </div>
    </div>
  )
}
