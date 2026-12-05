import { zodResolver } from '@hookform/resolvers/zod'
import { HardDrive, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { errorMessage } from '@/lib/errors'
import { Section } from '@/components/shared/section'
import { useUpdateGarage } from '../hooks'
import { quotaDefaults, quotaSchema } from '../schemas'
import type { Garage } from '../types'
import { formatGb, usagePct } from '../utils'
import { QuotaPicker } from './quota-picker'
import { StorageMeter } from './storage-meter'

export function GarageStorageCard({ garage }: { garage: Garage }) {
  const [open, setOpen] = useState(false)
  const pct = usagePct(garage.storageUsedMb, garage.storageQuotaMb)

  return (
    <Section title="Storage" description="Check-in photos and work media count towards the quota.">
      <p className="tabular text-2xl font-semibold">{formatGb(garage.storageUsedMb)}</p>
      <p className="text-muted-foreground tabular text-sm">
        used of {formatGb(garage.storageQuotaMb, 0)}
      </p>
      <div className="mt-3">
        <StorageMeter usedMb={garage.storageUsedMb} quotaMb={garage.storageQuotaMb} size="lg" />
      </div>
      {pct >= 90 && (
        <p className="text-destructive mt-2 text-sm">
          Almost full. Uploads are blocked at 100%. Consider raising the quota.
        </p>
      )}
      <Button variant="outline" className="mt-4 w-full" onClick={() => setOpen(true)}>
        <HardDrive /> Change quota
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open && <QuotaForm garage={garage} onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </Section>
  )
}

function QuotaForm({ garage, onDone }: { garage: Garage; onDone: () => void }) {
  const update = useUpdateGarage(garage.id)
  const form = useForm({
    resolver: zodResolver(quotaSchema),
    defaultValues: quotaDefaults(garage.storageQuotaMb),
    mode: 'onTouched',
  })
  const quota = useWatch({ control: form.control, name: 'quota' })

  const submit = form.handleSubmit(({ storageQuotaMb }) => {
    if (storageQuotaMb < garage.storageUsedMb) {
      form.setError('customGb', {
        message: `Must be at least ${formatGb(garage.storageUsedMb)} (already used)`,
      })
      if (quota !== 'custom') toast.error('That quota is below what the garage already uses.')
      return
    }
    update.mutate(
      { storageQuotaMb },
      {
        onSuccess: () => {
          toast.success(`Quota set to ${formatGb(storageQuotaMb, 0)}`)
          onDone()
        },
        onError: (error) => toast.error(errorMessage(error, 'Could not change the quota.')),
      },
    )
  })

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Change storage quota</DialogTitle>
        <DialogDescription>
          {garage.name} uses {formatGb(garage.storageUsedMb)} today.
        </DialogDescription>
      </DialogHeader>
      <QuotaPicker
        idPrefix="dialog"
        quota={quota}
        onQuotaChange={(v) => form.setValue('quota', v, { shouldValidate: true })}
        customGbProps={form.register('customGb')}
        error={form.formState.errors.customGb?.message}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending && <LoaderCircle className="animate-spin" />}
          Save quota
        </Button>
      </DialogFooter>
    </form>
  )
}
