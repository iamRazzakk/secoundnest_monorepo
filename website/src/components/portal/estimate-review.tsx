'use client'

import { Check, LoaderCircle, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { submitEstimateDecisions } from '@/app/j/[token]/actions'
import { StickyAction } from '@/components/portal/sticky-action'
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
import { telHref } from '@/lib/domain/format'
import { formatINR, lineAmounts, sumAmounts } from '@/lib/domain/money'
import { cn } from '@/lib/utils'
import type { Decision, Estimate, EstimateItem } from '@/types/portal'

type Choice = Exclude<Decision, 'pending'>

/** M6: the customer decides on every item separately; totals follow the approved items. */
export function EstimateReview({
  token,
  estimate,
  advisorPhone,
}: {
  token: string
  estimate: Estimate
  advisorPhone: string
}) {
  const submitted = estimate.submittedAt !== null
  const [choices, setChoices] = useState<Record<string, Choice | undefined>>(() =>
    Object.fromEntries(
      estimate.items.map((i) => [i.id, i.decision === 'pending' ? undefined : i.decision]),
    ),
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const online = useOnline()

  const approvedItems = estimate.items.filter((i) => choices[i.id] === 'approved')
  const declinedCount = estimate.items.filter((i) => choices[i.id] === 'declined').length
  const undecided = estimate.items.length - approvedItems.length - declinedCount
  const amounts = sumAmounts(approvedItems)

  const mutation = useActionMutation(
    (decisions: Record<string, Choice>) => submitEstimateDecisions(token, decisions),
    {
      onSuccess: () => {
        setConfirmOpen(false)
        toast.success('Decisions sent to the garage')
      },
      onError: (error) => toast.error(error.message),
    },
  )

  const parts = estimate.items.filter((i) => i.kind === 'part')
  const labour = estimate.items.filter((i) => i.kind !== 'part')

  return (
    <div className="space-y-6">
      {!submitted && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
            {undecided === 0
              ? 'All items decided'
              : `${undecided} of ${estimate.items.length} items left to decide`}
          </p>
          <Button
            variant="ghost"
            className="text-primary"
            onClick={() =>
              setChoices(Object.fromEntries(estimate.items.map((i) => [i.id, 'approved' as const])))
            }
          >
            Approve all
          </Button>
        </div>
      )}

      {[
        { title: 'Parts', items: parts },
        { title: 'Labour', items: labour },
      ].map((group) =>
        group.items.length ? (
          <section key={group.title} aria-label={group.title}>
            <h2 className="text-muted-foreground mb-2 text-sm font-medium">{group.title}</h2>
            <ul className="space-y-3">
              {group.items.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  choice={choices[item.id]}
                  readOnly={submitted}
                  onChange={(c) => setChoices((prev) => ({ ...prev, [item.id]: c }))}
                />
              ))}
            </ul>
          </section>
        ) : null,
      )}

      <section aria-labelledby="totals-heading" className="bg-card rounded-lg border p-4">
        <h2 id="totals-heading" className="mb-3 font-semibold">
          Approved items
        </h2>
        <Totals amounts={amounts} totalLabel={`Total for ${approvedItems.length} approved`} />
        {declinedCount > 0 && (
          <p className="text-muted-foreground mt-3 text-sm">
            {declinedCount} declined item{declinedCount > 1 ? 's are' : ' is'} not included.
          </p>
        )}
      </section>

      {submitted ? (
        <div className="bg-muted/60 rounded-lg p-4 text-sm">
          <p>
            Your decisions are with the garage. Need to change something? Call your advisor and they
            will update the estimate.
          </p>
          <Button asChild variant="outline" size="xl" className="mt-3 w-full">
            <a href={telHref(advisorPhone)}>
              <Phone aria-hidden /> Call advisor
            </a>
          </Button>
        </div>
      ) : (
        <StickyAction
          hint={
            !online
              ? "You're offline. Connect to send your decisions."
              : undecided > 0
                ? 'Approve or decline every item to continue'
                : undefined
          }
        >
          <Button
            size="xl"
            className="w-full"
            disabled={undecided > 0 || !online}
            onClick={() => setConfirmOpen(true)}
          >
            Submit decisions
            <span className="tabular-nums">· {formatINR(amounts.total)}</span>
          </Button>
        </StickyAction>
      )}

      <Dialog open={confirmOpen} onOpenChange={(o) => !mutation.isPending && setConfirmOpen(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send your decisions?</DialogTitle>
            <DialogDescription>
              The garage will start work on the {approvedItems.length} approved item
              {approvedItems.length === 1 ? '' : 's'}
              {declinedCount > 0 ? ` and skip the ${declinedCount} declined` : ''}.
            </DialogDescription>
          </DialogHeader>
          <ul className="max-h-60 space-y-2 overflow-y-auto text-sm">
            {estimate.items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                {choices[item.id] === 'approved' ? (
                  <Check className="text-success size-4 shrink-0" aria-label="Approved" />
                ) : (
                  <X className="text-destructive size-4 shrink-0" aria-label="Declined" />
                )}
                <span
                  className={cn(
                    'flex-1',
                    choices[item.id] === 'declined' && 'text-muted-foreground line-through',
                  )}
                >
                  {item.name}
                </span>
                <span className="tabular-nums">{formatINR(lineAmounts(item).total)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t pt-3 font-semibold tabular-nums">
            <span>Approved total</span>
            <span>{formatINR(amounts.total)}</span>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="xl"
              onClick={() => setConfirmOpen(false)}
              disabled={mutation.isPending}
            >
              Go back
            </Button>
            <Button
              size="xl"
              disabled={mutation.isPending}
              onClick={() =>
                mutation.mutate(
                  Object.fromEntries(
                    Object.entries(choices).filter((e): e is [string, Choice] => !!e[1]),
                  ),
                )
              }
            >
              {mutation.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
              {mutation.isPending ? 'Sending...' : 'Yes, send to garage'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ItemCard({
  item,
  choice,
  readOnly,
  onChange,
}: {
  item: EstimateItem
  choice: Choice | undefined
  readOnly: boolean
  onChange: (c: Choice) => void
}) {
  const line = lineAmounts(item)
  return (
    <li
      className={cn(
        'bg-card rounded-lg border p-4 transition-colors',
        choice === 'approved' && 'border-success/50',
        choice === 'declined' && 'bg-muted/50',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              'font-medium',
              choice === 'declined' && 'text-muted-foreground line-through',
            )}
          >
            {item.name}
          </p>
          {item.description && (
            <p className="text-muted-foreground mt-0.5 text-sm">{item.description}</p>
          )}
          <p className="text-muted-foreground mt-1 text-xs tabular-nums">
            {item.qty} × {formatINR(item.unitPrice)} + {item.gstRate}% GST
          </p>
        </div>
        <p className="shrink-0 text-right font-semibold tabular-nums">{formatINR(line.total)}</p>
      </div>
      {readOnly ? (
        <div className="mt-3">
          {choice === 'approved' ? (
            <Badge className="bg-success/15 text-success border-transparent">
              <Check aria-hidden /> Approved
            </Badge>
          ) : (
            <Badge variant="secondary">
              <X aria-hidden /> Declined
            </Badge>
          )}
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label={`Decision for ${item.name}`}
          className="mt-3 grid grid-cols-2 gap-2"
        >
          <ChoiceButton
            checked={choice === 'declined'}
            onSelect={() => onChange('declined')}
            tone="decline"
          />
          <ChoiceButton
            checked={choice === 'approved'}
            onSelect={() => onChange('approved')}
            tone="approve"
          />
        </div>
      )}
    </li>
  )
}

function ChoiceButton({
  checked,
  onSelect,
  tone,
}: {
  checked: boolean
  onSelect: () => void
  tone: 'approve' | 'decline'
}) {
  const Icon = tone === 'approve' ? Check : X
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        'focus-visible:ring-ring/50 flex h-12 items-center justify-center gap-2 rounded-lg border text-[15px] font-medium transition-colors outline-none focus-visible:ring-[3px]',
        !checked && 'bg-background hover:bg-accent',
        checked && tone === 'approve' && 'bg-success border-success text-background',
        checked && tone === 'decline' && 'bg-foreground border-foreground text-background',
      )}
    >
      <Icon className="size-4" aria-hidden />
      {tone === 'approve' ? 'Approve' : 'Decline'}
    </button>
  )
}
