import { PageHeading } from '@/components/portal/page-heading'
import { RequestForm } from '@/components/portal/request-form'
import { RequestList } from '@/components/portal/request-list'
import { formatDateTime } from '@/lib/domain/format'
import { getRequests, getServices } from '@/lib/portal'

export const metadata = { title: 'Request a repair' }

/** M10: Ask for Quote with category and photos; review and approve quotes with Buy Now. */
export default async function PortalRequestPage({ params }: PageProps<'/j/[token]/request'>) {
  const { token } = await params
  const [requests, services] = await Promise.all([getRequests(token), getServices(token)])

  return (
    <div className="space-y-8">
      <section aria-labelledby="ask-heading">
        <PageHeading
          title="Request a repair"
          description="Noticed something else? Send photos and a short note. Your advisor will reply with a quote."
        />
        <h2 id="ask-heading" className="sr-only">
          Ask for a quote
        </h2>
        <RequestForm token={token} />
      </section>

      <section aria-labelledby="mine-heading">
        <h2 id="mine-heading" className="mb-3 text-lg font-semibold">
          Your requests
        </h2>
        <RequestList
          token={token}
          locked={services.locked}
          requests={requests.map((r) => ({
            ...r,
            when: formatDateTime(r.createdAt),
            quotedWhen: r.quote ? formatDateTime(r.quote.sentAt) : null,
          }))}
        />
      </section>
    </div>
  )
}
