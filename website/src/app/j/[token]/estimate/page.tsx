import { ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/portal/empty-state'
import { EstimateReview } from '@/components/portal/estimate-review'
import { PageHeading } from '@/components/portal/page-heading'
import { formatDateTime } from '@/lib/domain/format'
import { getEstimate, getPortal } from '@/lib/portal'

export const metadata = { title: 'Estimate' }

/** M6/M9: item-by-item approve / decline. */
export default async function PortalEstimatePage({ params }: PageProps<'/j/[token]/estimate'>) {
  const { token } = await params
  const [estimate, portal] = await Promise.all([getEstimate(token), getPortal(token)])

  if (!estimate) {
    return (
      <>
        <PageHeading title="Estimate" />
        <EmptyState icon={ClipboardList} title="No estimate yet">
          After inspection, {portal.garage.name} will send an estimate here and on WhatsApp.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <PageHeading
        title="Estimate"
        description={
          estimate.submittedAt
            ? `${estimate.number} · decisions sent ${formatDateTime(estimate.submittedAt)}`
            : `${estimate.number} · approve or decline each item. Work starts only on what you approve.`
        }
      />
      <EstimateReview token={token} estimate={estimate} advisorPhone={portal.garage.advisorPhone} />
    </>
  )
}
