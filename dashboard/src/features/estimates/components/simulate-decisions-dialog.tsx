import { formatInr } from '@/lib/domain'
import { CircleCheck, CircleX, FlaskConical, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useSimulateDecisions } from '../hooks'
import type { ApprovalDecision, Estimate } from '../types'
import { lineAmount } from '../utils'

/** Mock mode only: stands in for the customer deciding item by item on the portal. */
export function SimulateDecisionsDialog({ estimate }: { estimate: Estimate }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full border-dashed">
          <FlaskConical /> Simulate customer approval
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DecisionsForm estimate={estimate} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function DecisionsForm({ estimate, onDone }: { estimate: Estimate; onDone: () => void }) {
  const simulate = useSimulateDecisions(estimate.id)
  const [decisions, setDecisions] = useState<Record<string, ApprovalDecision>>(() =>
    Object.fromEntries(
      estimate.items.map((i) => [i.id, i.approval === 'pending' ? 'approved' : i.approval]),
    ),
  )

  const apply = () =>
    simulate.mutate(decisions, {
      onSuccess: () => {
        toast.success('Customer decisions recorded')
        onDone()
      },
      onError: () => toast.error('Could not record the decisions. Try again.'),
    })

  return (
    <>
      <DialogHeader>
        <DialogTitle>Simulate customer approval</DialogTitle>
        <DialogDescription>
          Demo only. In production the customer approves or declines each item on their link.
        </DialogDescription>
      </DialogHeader>
      <ul className="divide-y rounded-lg border">
        {estimate.items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{item.description}</p>
              <p className="text-muted-foreground tabular text-xs">
                {formatInr(lineAmount(item))} + GST
              </p>
            </div>
            <ToggleGroup
              type="single"
              variant="outline"
              value={decisions[item.id]}
              onValueChange={(v) =>
                v && setDecisions((d) => ({ ...d, [item.id]: v as ApprovalDecision }))
              }
              aria-label={`Decision for ${item.description}`}
            >
              <ToggleGroupItem value="approved" className="h-11 px-3">
                <CircleCheck /> Approve
              </ToggleGroupItem>
              <ToggleGroupItem value="declined" className="h-11 px-3">
                <CircleX /> Decline
              </ToggleGroupItem>
            </ToggleGroup>
          </li>
        ))}
      </ul>
      <DialogFooter>
        <Button onClick={apply} disabled={simulate.isPending}>
          {simulate.isPending && <LoaderCircle className="animate-spin" />} Apply decisions
        </Button>
      </DialogFooter>
    </>
  )
}
