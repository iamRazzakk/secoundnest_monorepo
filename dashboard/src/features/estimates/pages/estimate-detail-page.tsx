import { formatRegNumber } from '@/lib/domain'
import { ArrowRight, LoaderCircle, Pencil, Receipt, RefreshCw, Save, Send } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { env } from '@/config/env'
import { href } from '@/config/routes'
import { useCreateInvoice } from '@/features/invoices/hooks'
import { timeAgo } from '@/lib/format'
import { ShareLinkCard } from '@/components/shared/share-link-card'
import { ErrorState } from '@/components/shared/states'
import { ApprovedVsFullTotals, EstimateItems } from '../components/estimate-items'
import { EstimateStatusBadge } from '../components/estimate-status'
import { EstimateTimeline } from '../components/estimate-timeline'
import { ItemsWithTotals } from '../components/items-with-totals'
import { SimulateDecisionsDialog } from '../components/simulate-decisions-dialog'
import { useEstimate, useLineItemsForm, useSendEstimate, useUpdateEstimate } from '../hooks'
import type { Estimate } from '../types'
import { countApprovals } from '../utils'

/** M6: estimate detail, per-item approval status, and the hand-off to invoicing. */
export default function EstimateDetailPage() {
  const { estimateId = '' } = useParams()
  const { data: estimate, isPending, isError, refetch } = useEstimate(estimateId)

  if (isPending) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading estimate" className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-64" />
      </div>
    )
  }
  if (isError || !estimate) {
    return (
      <>
        <PageHeader title="Estimate" />
        <ErrorState message="Could not load this estimate." onRetry={() => refetch()} />
      </>
    )
  }
  return <EstimateDetail key={estimate.id} estimate={estimate} />
}

function EstimateDetail({ estimate }: { estimate: Estimate }) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const send = useSendEstimate(estimate.id)
  const createInvoice = useCreateInvoice()
  const isDraft = estimate.status === 'draft'
  const { approved } = countApprovals(estimate.items)

  if (editing && isDraft) {
    return <EditEstimate estimate={estimate} onDone={() => setEditing(false)} />
  }

  const sendNow = () =>
    send.mutate(undefined, {
      onSuccess: () =>
        toast.success(
          isDraft ? `Sent to ${estimate.customerName} on WhatsApp` : 'Link sent again on WhatsApp',
        ),
      onError: () => toast.error('Could not send. Please try again.'),
    })

  const invoice = () =>
    createInvoice.mutate(estimate.id, {
      onSuccess: (inv) => {
        toast.success(`Invoice ${inv.number} created`)
        navigate(href.invoice(inv.id))
      },
      onError: () => toast.error('Could not create the invoice. Please try again.'),
    })

  let primary: ReactNode = null
  if (isDraft) {
    primary = (
      <Button size="xl" className="flex-1 md:flex-none" onClick={sendNow} disabled={send.isPending}>
        {send.isPending ? <LoaderCircle className="animate-spin" /> : <Send />} Send to customer
      </Button>
    )
  } else if (estimate.invoiceId) {
    primary = (
      <Button size="xl" variant="outline" className="flex-1 md:flex-none" asChild>
        <Link to={href.invoice(estimate.invoiceId)}>
          <Receipt /> View invoice
        </Link>
      </Button>
    )
  } else if (approved > 0) {
    primary = (
      <Button
        size="xl"
        className="flex-1 md:flex-none"
        onClick={invoice}
        disabled={createInvoice.isPending}
      >
        {createInvoice.isPending ? <LoaderCircle className="animate-spin" /> : <Receipt />}
        <span className="md:hidden">Create invoice</span>
        <span className="hidden md:inline">Create invoice from approved items</span>
      </Button>
    )
  }

  const editButton = isDraft && (
    <Button variant="outline" size="xl" onClick={() => setEditing(true)}>
      <Pencil /> Edit
    </Button>
  )

  return (
    <div className="pb-16 md:pb-0">
      <PageHeader
        title={`Estimate ${estimate.number}`}
        description={`Created ${timeAgo(estimate.createdAt)}${estimate.sentAt ? ` · sent ${timeAgo(estimate.sentAt)}` : ''}`}
        actions={
          <div className="hidden flex-wrap gap-2 md:flex">
            {editButton}
            {primary}
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <EstimateStatusBadge status={estimate.status} />
        <span className="flex items-center gap-2">
          <VehicleTypeIcon type={estimate.vehicleType} className="text-muted-foreground size-4" />
          <RegPlate value={estimate.regNumber} />
        </span>
        <span className="font-medium">{estimate.customerName}</span>
        <Link
          to={href.job(estimate.jobId)}
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
        >
          View job <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="min-w-0 space-y-6">
          <EstimateItems items={estimate.items} showApproval={!isDraft} />
          {isDraft ? (
            <p className="text-muted-foreground text-sm">
              Draft: the customer has not seen this yet. Edit freely, then send it.
            </p>
          ) : (
            <ApprovedVsFullTotals items={estimate.items} />
          )}
        </div>

        <div className="space-y-4">
          {!isDraft && (
            <ShareLinkCard
              token={estimate.portalToken}
              phone={estimate.customerPhone}
              message={`Hi ${estimate.customerName}, your estimate ${estimate.number} for ${formatRegNumber(estimate.regNumber)} is ready. Review and approve each item here:`}
              description="The customer approves or declines each item on this page."
            >
              <Button
                variant="ghost"
                className="mt-2 w-full"
                onClick={sendNow}
                disabled={send.isPending}
              >
                {send.isPending ? <LoaderCircle className="animate-spin" /> : <RefreshCw />} Resend
                link on WhatsApp
              </Button>
            </ShareLinkCard>
          )}
          {env.VITE_USE_MOCKS && !isDraft && (
            <section className="rounded-lg border border-dashed p-4">
              <p className="text-sm font-medium">Demo mode</p>
              <p className="text-muted-foreground mt-1 mb-3 text-sm">
                No real customer here. Record their decisions to try the flow.
              </p>
              <SimulateDecisionsDialog estimate={estimate} />
            </section>
          )}
          <EstimateTimeline events={estimate.timeline} />
        </div>
      </div>

      {(primary || editButton) && (
        <StickyFooter className="md:hidden">
          {editButton}
          {primary}
        </StickyFooter>
      )}
    </div>
  )
}

function EditEstimate({ estimate, onDone }: { estimate: Estimate; onDone: () => void }) {
  const form = useLineItemsForm(estimate.items)
  const update = useUpdateEstimate(estimate.id)
  const [intent, setIntent] = useState<'draft' | 'send'>()

  const submit = (send: boolean) =>
    form.handleSubmit(({ items }) => {
      setIntent(send ? 'send' : 'draft')
      update.mutate(
        { items, send },
        {
          onSuccess: () => {
            toast.success(send ? `Sent to ${estimate.customerName} on WhatsApp` : 'Draft saved')
            onDone()
          },
          onError: () => toast.error('Could not save. Please try again.'),
        },
      )
    })()

  const busy = update.isPending
  const spin = (which: 'draft' | 'send') =>
    busy && intent === which ? <LoaderCircle className="animate-spin" /> : null

  return (
    <>
      <PageHeader
        title={`Edit ${estimate.number}`}
        description={`${estimate.customerName} · ${formatRegNumber(estimate.regNumber)}`}
        actions={
          <Button variant="ghost" onClick={onDone} disabled={busy}>
            Cancel
          </Button>
        }
      />
      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <ItemsWithTotals
          form={form}
          actions={
            <>
              <Button type="button" size="xl" disabled={busy} onClick={() => submit(true)}>
                {spin('send') ?? <Send />} Save and send
              </Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => submit(false)}>
                {spin('draft') ?? <Save />} Save draft
              </Button>
            </>
          }
          barActions={
            <>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-12"
                disabled={busy}
                onClick={() => submit(false)}
                aria-label="Save draft"
              >
                {spin('draft') ?? <Save />}
              </Button>
              <Button type="button" size="xl" disabled={busy} onClick={() => submit(true)}>
                {spin('send') ?? <Send />} Send
              </Button>
            </>
          }
        />
      </form>
    </>
  )
}
