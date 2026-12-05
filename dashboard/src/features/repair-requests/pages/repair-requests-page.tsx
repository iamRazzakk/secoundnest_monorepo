import { Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { href } from '@/config/routes'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/shared/states'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CategoryLabel, RequestStatusBadge } from '../components/request-badges'
import { useRepairRequests } from '../hooks'
import type { RepairRequest } from '../types'

/** M10: extra work customers asked for from their link ("Ask for Quote"). */
export default function RepairRequestsPage() {
  const { data: requests = [], isPending, isError, refetch } = useRepairRequests()
  const unread = requests.filter((r) => !r.seen).length

  return (
    <>
      <PageHeader
        title="Repair requests"
        description={
          !isPending && unread > 0
            ? `${unread} new ${unread === 1 ? 'request' : 'requests'} waiting for a quotation.`
            : 'Extra work customers ask for from their link. Reply with a quotation.'
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="bg-card overflow-hidden rounded-lg border">
          {isPending ? (
            <ListSkeleton />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No requests yet"
              description="When a customer asks for a quote on their link, it shows up here."
            />
          ) : (
            <ul className="divide-y">
              {requests.map((r) => (
                <li key={r.id}>
                  <RequestRow request={r} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  )
}

function RequestRow({ request: r }: { request: RepairRequest }) {
  const unread = !r.seen
  return (
    <Link
      to={href.repairRequest(r.id)}
      className={cn(
        'hover:bg-muted/30 focus-visible:ring-ring flex gap-3 px-4 py-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        unread && 'bg-primary/5',
      )}
    >
      <div className="flex shrink-0 -space-x-3">
        {r.photos.slice(0, 2).map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="ring-card size-12 rounded-md border object-cover ring-2"
          />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className={cn('flex items-center gap-2', unread ? 'font-semibold' : 'font-medium')}>
            {unread && <span className="bg-primary size-2 shrink-0 rounded-full" aria-hidden />}
            {unread && <span className="sr-only">Unread: </span>}
            <CategoryLabel category={r.category} />
          </p>
          <RequestStatusBadge status={r.status} />
        </div>
        <p
          className={cn('mt-1 line-clamp-2', unread ? 'text-foreground' : 'text-muted-foreground')}
        >
          {r.description}
        </p>
        <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <RegPlate value={r.regNumber} />
          <span>{r.customerName}</span>
          <span>·</span>
          <time dateTime={r.createdAt}>{timeAgo(r.createdAt)}</time>
          {r.photos.length > 0 && (
            <span>
              · {r.photos.length} {r.photos.length === 1 ? 'photo' : 'photos'}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
