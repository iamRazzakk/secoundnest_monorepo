'use client'

import { CircleCheck, Inbox, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { acceptQuote } from '@/app/j/[token]/actions'
import { EmptyState } from '@/components/portal/empty-state'
import { LineItems } from '@/components/portal/line-items'
import { Totals } from '@/components/portal/totals'
import { Badge } from '@/components/ui/badge'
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
import { REPAIR_REQUEST_CATEGORY_LABELS } from '@/lib/domain/job'
import { formatINR, sumAmounts } from '@/lib/domain/money'
import { cn } from '@/lib/utils'
import type { RepairRequest, RepairRequestStatus } from '@/types/portal'

type Row = RepairRequest & { when: string; quotedWhen: string | null }

const STATUS: Record<RepairRequestStatus, { label: string; className: string }> = {
  requested: { label: 'Requested', className: 'bg-muted text-foreground' },
  quoted: { label: 'Quoted', className: 'bg-primary text-primary-foreground' },
  accepted: { label: 'Accepted', className: 'bg-success/15 text-success' },
}

export function RequestList({
  token,
  requests,
  locked,
}: {
  token: string
  requests: Row[]
  locked: boolean
}) {
  const [confirm, setConfirm] = useState<Row | null>(null)
  const online = useOnline()
  const mutation = useActionMutation((id: string) => acceptQuote(token, id), {
    onSuccess: () => {
      toast.success('Quote approved', {
        description: 'The garage will add this repair to your job.',
      })
      setConfirm(null)
    },
    onError: (e) => toast.error(e.message),
  })

  if (requests.length === 0) {
    return (
      <EmptyState icon={Inbox} title="No requests yet">
        Requests you send appear here with their status: Requested, Quoted, Accepted.
      </EmptyState>
    )
  }

  return (
    <>
      <ul className="space-y-3">
        {requests.map((r) => {
          const total = r.quote ? sumAmounts(r.quote.items) : null
          return (
            <li
              key={r.id}
              className={cn(
                'bg-card rounded-lg border p-4',
                r.status === 'quoted' && 'border-primary/50',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{REPAIR_REQUEST_CATEGORY_LABELS[r.category]}</h3>
                  <p className="text-muted-foreground text-xs">Sent {r.when}</p>
                </div>
                <Badge className={cn('border-transparent', STATUS[r.status].className)}>
                  {STATUS[r.status].label}
                </Badge>
              </div>
              <p className="mt-2 text-[15px]">{r.description}</p>
              {r.photos.length > 0 && (
                <ul className="mt-3 flex gap-2 overflow-x-auto">
                  {r.photos.map((src, i) => (
                    <li key={i} className="shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element -- data URIs / storage URLs */}
                      <img
                        src={src}
                        alt={`Request photo ${i + 1}`}
                        className="size-16 rounded-md object-cover"
                      />
                    </li>
                  ))}
                </ul>
              )}
              <Steps status={r.status} />

              {r.quote && total && (
                <div className="bg-muted/50 mt-4 rounded-lg p-3">
                  <p className="text-sm font-medium">
                    Quotation{r.quotedWhen ? ` · ${r.quotedWhen}` : ''}
                  </p>
                  {r.quote.note && (
                    <p className="text-muted-foreground mt-1 mb-3 text-sm">{r.quote.note}</p>
                  )}
                  <LineItems items={r.quote.items} />
                  <Totals amounts={total} className="mt-3" />
                  {r.status === 'quoted' ? (
                    <Button
                      size="xl"
                      className="mt-4 w-full"
                      disabled={locked || !online}
                      onClick={() => setConfirm(r)}
                    >
                      Buy Now <span className="tabular-nums">· {formatINR(total.total)}</span>
                    </Button>
                  ) : (
                    <p className="text-success mt-3 flex items-center gap-2 text-sm font-medium">
                      <CircleCheck className="size-4" aria-hidden /> Approved and added to your job
                    </p>
                  )}
                  {locked && r.status === 'quoted' && (
                    <p className="text-muted-foreground mt-2 text-xs">
                      This visit is paid. Call the garage to book this repair.
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && !mutation.isPending && setConfirm(null)}>
        <DialogContent>
          {confirm?.quote && (
            <>
              <DialogHeader>
                <DialogTitle>Approve this quote?</DialogTitle>
                <DialogDescription>
                  {REPAIR_REQUEST_CATEGORY_LABELS[confirm.category]} for{' '}
                  <span className="text-foreground font-semibold tabular-nums">
                    {formatINR(sumAmounts(confirm.quote.items).total)}
                  </span>{' '}
                  incl. GST. It is added to your job and final invoice.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  size="xl"
                  disabled={mutation.isPending}
                  onClick={() => setConfirm(null)}
                >
                  Not now
                </Button>
                <Button
                  size="xl"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(confirm.id)}
                >
                  {mutation.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
                  {mutation.isPending ? 'Approving...' : 'Approve and add'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

function Steps({ status }: { status: RepairRequestStatus }) {
  const order: RepairRequestStatus[] = ['requested', 'quoted', 'accepted']
  const at = order.indexOf(status)
  return (
    <ol className="mt-3 flex items-center gap-2 text-xs" aria-label="Request progress">
      {order.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn('size-2 rounded-full', i <= at ? 'bg-primary' : 'bg-border')}
            aria-hidden
          />
          <span className={i <= at ? 'font-medium' : 'text-muted-foreground'}>
            {STATUS[s].label}
            {i === at && <span className="sr-only"> (current)</span>}
          </span>
          {i < order.length - 1 && <span className="bg-border h-px w-4" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}
