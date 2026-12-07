import { formatRegNumber } from '@/lib/domain'
import { ArrowRight, FilePlus, FlaskConical, LoaderCircle, Send } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { VehicleTypeIcon } from '@/components/shared/vehicle-type-icon'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { env } from '@/config/env'
import { href } from '@/config/routes'
import { EstimateItems } from '@/features/estimates/components/estimate-items'
import { ItemsWithTotals } from '@/features/estimates/components/items-with-totals'
import { ShareLinkCard } from '@/components/shared/share-link-card'
import { ErrorState } from '@/components/shared/states'
import { TotalsSummary } from '@/features/estimates/components/totals-summary'
import { useLineItemsForm } from '@/features/estimates/hooks'
import { computeTotals } from '@/features/estimates/utils'
import { formatDateTime } from '@/lib/format'
import { timeAgo } from '@/lib/format'
import { PhotoGallery } from '../components/photo-gallery'
import { CategoryLabel, RequestStatusBadge } from '../components/request-badges'
import {
  useAddToJob,
  useMarkSeen,
  useRepairRequest,
  useSendQuotation,
  useSimulateBuyNow,
} from '../hooks'
import type { RepairRequest } from '../types'
import { CATEGORY_LABELS } from '../utils'

/** M10: review the customer's photos and description, then quote. */
export default function RepairRequestDetailPage() {
  const { requestId = '' } = useParams()
  const { data: request, isPending, isError, refetch } = useRepairRequest(requestId)

  if (isPending) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading request" className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-56" />
      </div>
    )
  }
  if (isError || !request) {
    return (
      <>
        <PageHeader title="Repair request" />
        <ErrorState message="Could not load this request." onRetry={() => refetch()} />
      </>
    )
  }
  return <RequestDetail key={request.id} request={request} />
}

function RequestDetail({ request }: { request: RepairRequest }) {
  const { mutate: markSeen } = useMarkSeen(request.id)
  const unseen = !request.seen
  useEffect(() => {
    if (unseen) markSeen()
  }, [unseen, markSeen])

  return (
    <div className="pb-16 md:pb-0">
      <PageHeader
        title={CATEGORY_LABELS[request.category]}
        description={`Requested ${timeAgo(request.createdAt)} by ${request.customerName}`}
      />

      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <RequestStatusBadge status={request.status} />
        <span className="flex items-center gap-2">
          <VehicleTypeIcon type={request.vehicleType} className="text-muted-foreground size-4" />
          <RegPlate value={request.regNumber} />
        </span>
        <span className="font-medium">{request.customerName}</span>
        <Link
          to={href.job(request.jobId)}
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
        >
          View job <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="photos-h">
          <h2 id="photos-h" className="mb-3 text-base font-semibold">
            Photos
          </h2>
          {request.photos.length ? (
            <PhotoGallery photos={request.photos} label={CATEGORY_LABELS[request.category]} />
          ) : (
            <p className="text-muted-foreground text-sm">No photos attached.</p>
          )}
        </section>
        <section aria-labelledby="desc-h" className="bg-card self-start rounded-lg border p-4">
          <h2 id="desc-h" className="text-sm font-semibold">
            What the customer says
          </h2>
          <p className="mt-2 text-sm text-pretty whitespace-pre-line">{request.description}</p>
          <p className="text-muted-foreground mt-3 text-sm">
            <CategoryLabel category={request.category} />
          </p>
        </section>
      </div>

      {request.status === 'new' ? (
        <QuotationBuilder request={request} />
      ) : (
        <QuotationView request={request} />
      )}
    </div>
  )
}

function QuotationBuilder({ request }: { request: RepairRequest }) {
  const form = useLineItemsForm()
  const send = useSendQuotation(request.id)

  const submit = () =>
    form.handleSubmit(({ items }) =>
      send.mutate(items, {
        onSuccess: () => toast.success(`Quotation sent to ${request.customerName} on WhatsApp`),
        onError: () => toast.error('Could not send the quotation. Please try again.'),
      }),
    )()

  const icon = send.isPending ? <LoaderCircle className="animate-spin" /> : <Send />

  return (
    <section aria-labelledby="quote-h">
      <h2 id="quote-h" className="mb-1 text-lg font-semibold">
        Quotation
      </h2>
      <p className="text-muted-foreground mb-4 text-sm">
        The customer sees this on their link and taps Buy Now to approve.
      </p>
      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <ItemsWithTotals
          form={form}
          actions={
            <Button type="button" size="xl" disabled={send.isPending} onClick={submit}>
              {icon} Send quotation
            </Button>
          }
          barActions={
            <Button type="button" size="xl" disabled={send.isPending} onClick={submit}>
              {icon} Send quotation
            </Button>
          }
        />
      </form>
    </section>
  )
}

function QuotationView({ request }: { request: RepairRequest }) {
  const navigate = useNavigate()
  const buyNow = useSimulateBuyNow(request.id)
  const addToJob = useAddToJob(request.id)
  const quotation = request.quotation
  if (!quotation) return null

  const add = () =>
    addToJob.mutate(undefined, {
      onSuccess: (estimate) => {
        toast.success(`Added to the job as ${estimate.number}`)
        navigate(href.estimate(estimate.id))
      },
      onError: () => toast.error('Could not add it to the job. Please try again.'),
    })

  return (
    <section aria-labelledby="quote-h">
      <h2 id="quote-h" className="mb-1 text-lg font-semibold">
        Quotation
      </h2>
      <p className="text-muted-foreground mb-4 text-sm">
        Sent {formatDateTime(quotation.sentAt)}
        {request.decidedAt &&
          ` · ${request.status === 'accepted' ? 'accepted' : 'declined'} ${timeAgo(request.decidedAt)}`}
      </p>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="min-w-0 space-y-4">
          <EstimateItems
            items={quotation.items.map((i) => ({ ...i, approval: 'pending' as const }))}
            showApproval={false}
          />
          <div className="bg-card rounded-lg border p-4">
            <TotalsSummary totals={computeTotals(quotation.items)} />
          </div>
        </div>

        <div className="space-y-4">
          {request.status === 'accepted' && (
            <section className="bg-card rounded-lg border p-4">
              <h2 className="text-sm font-semibold">Customer bought this</h2>
              <p className="text-muted-foreground mt-1 text-sm">
                {request.estimateId
                  ? 'It is on the job as an approved estimate.'
                  : 'Add it to the job so it is worked on and billed with the rest.'}
              </p>
              {request.estimateId ? (
                <Button variant="outline" className="mt-3 w-full" asChild>
                  <Link to={href.estimate(request.estimateId)}>
                    View estimate <ArrowRight />
                  </Link>
                </Button>
              ) : (
                <Button className="mt-3 w-full" onClick={add} disabled={addToJob.isPending}>
                  {addToJob.isPending ? <LoaderCircle className="animate-spin" /> : <FilePlus />}{' '}
                  Add to job
                </Button>
              )}
            </section>
          )}

          {request.status === 'quoted' && (
            <>
              <ShareLinkCard
                token={request.portalToken}
                phone={request.customerPhone}
                message={`Hi ${request.customerName}, here is the quotation for your ${CATEGORY_LABELS[request.category].toLowerCase()} request on ${formatRegNumber(request.regNumber)}. Tap Buy Now to approve:`}
                description="Waiting for the customer to tap Buy Now."
              />
              {env.VITE_USE_MOCKS && (
                <section className="rounded-lg border border-dashed p-4">
                  <p className="text-sm font-medium">Demo mode</p>
                  <p className="text-muted-foreground mt-1 mb-3 text-sm">
                    No real customer here. Pretend they accepted the quote.
                  </p>
                  <Button
                    variant="outline"
                    className="w-full border-dashed"
                    disabled={buyNow.isPending}
                    onClick={() =>
                      buyNow.mutate(undefined, {
                        onSuccess: () => toast.success('Customer accepted the quotation'),
                        onError: () => toast.error('Could not simulate. Please try again.'),
                      })
                    }
                  >
                    {buyNow.isPending ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <FlaskConical />
                    )}{' '}
                    Simulate customer Buy Now
                  </Button>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
