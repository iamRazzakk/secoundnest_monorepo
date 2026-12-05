'use client'

import { CircleCheck, Clock, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { buyAddon } from '@/app/j/[token]/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { useOnline } from '@/hooks/use-online'
import { formatINR, lineAmounts } from '@/lib/domain/money'
import { cn } from '@/lib/utils'
import type { AddonService, ServicesView } from '@/types/portal'

export function AddonList({
  token,
  catalogue,
  addedIds,
  locked,
}: ServicesView & { token: string }) {
  const [selected, setSelected] = useState<AddonService | null>(null)
  const online = useOnline()
  const mutation = useActionMutation((id: string) => buyAddon(token, id), {
    onSuccess: () => {
      toast.success(`${selected?.name ?? 'Service'} added to your visit`)
      setSelected(null)
    },
    onError: (e) => toast.error(e.message),
  })

  return (
    <>
      {locked && (
        <p className="bg-muted mb-4 rounded-lg p-3 text-sm">
          This visit is already paid, so nothing more can be added online. Call the garage if you
          need something else done.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {catalogue.map((svc) => {
          const added = addedIds.includes(svc.id)
          return (
            <li
              key={svc.id}
              className={cn(
                'bg-card flex flex-col rounded-lg border p-4',
                added && 'border-success/50',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold">{svc.name}</h2>
                <p className="shrink-0 text-right font-semibold tabular-nums">
                  {formatINR(svc.price)}
                  <span className="text-muted-foreground block text-[11px] font-normal">
                    + {svc.gstRate}% GST
                  </span>
                </p>
              </div>
              <p className="text-muted-foreground mt-1 flex-1 text-sm">{svc.description}</p>
              <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs">
                <Clock className="size-3.5" aria-hidden /> About {svc.duration}
              </p>
              {added ? (
                <p className="text-success mt-3 flex h-12 items-center justify-center gap-2 rounded-lg bg-[color-mix(in_oklab,var(--success)_12%,transparent)] font-medium">
                  <CircleCheck className="size-5" aria-hidden /> Added to this visit
                </p>
              ) : (
                <Button
                  size="xl"
                  className="mt-3"
                  disabled={locked || !online}
                  onClick={() => setSelected(svc)}
                  aria-label={`Buy ${svc.name} now`}
                >
                  Buy Now
                </Button>
              )}
            </li>
          )
        })}
      </ul>

      <Dialog
        open={!!selected}
        onOpenChange={(o) => !o && !mutation.isPending && setSelected(null)}
      >
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Add {selected.name}?</DialogTitle>
                <DialogDescription>
                  The garage will do it during this visit. It is added to your final invoice; you
                  pay together at the end.
                </DialogDescription>
              </DialogHeader>
              <dl className="space-y-1 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Price</dt>
                  <dd>{formatINR(selected.price)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">GST {selected.gstRate}%</dt>
                  <dd>
                    {formatINR(
                      lineAmounts({ qty: 1, unitPrice: selected.price, gstRate: selected.gstRate })
                        .total - selected.price,
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>
                    {formatINR(
                      lineAmounts({ qty: 1, unitPrice: selected.price, gstRate: selected.gstRate })
                        .total,
                    )}
                  </dd>
                </div>
              </dl>
              <DialogFooter>
                <Button
                  variant="outline"
                  size="xl"
                  disabled={mutation.isPending}
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </Button>
                <Button
                  size="xl"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(selected.id)}
                >
                  {mutation.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
                  {mutation.isPending ? 'Adding...' : 'Confirm and add'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
