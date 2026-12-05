import { formatInr } from '@/lib/domain'
import { FileText, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { href } from '@/config/routes'
import { timeAgo } from '@/lib/format'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/shared/states'
import { EstimateStatusBadge } from '../components/estimate-status'
import { useEstimates } from '../hooks'
import type { Estimate, EstimateStatus } from '../types'
import { computeTotals, countApprovals } from '../utils'

const TABS: { value: 'all' | EstimateStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'partly_approved', label: 'Partly approved' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
]

const COLS = 'lg:grid-cols-[minmax(0,1.3fr)_8.5rem_minmax(0,1fr)_7rem_7.5rem_9.5rem]'

/** M6: parts + labour estimates and where each one stands with the customer. */
export default function EstimatesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('all')
  const { data: estimates = [], isPending, isError, refetch } = useEstimates()
  const count = (v: (typeof TABS)[number]['value']) =>
    v === 'all' ? estimates.length : estimates.filter((e) => e.status === v).length

  return (
    <>
      <PageHeader
        title="Estimates"
        description="Parts and labour with GST. Customers approve item by item."
        actions={
          <Button asChild>
            <Link to={href.newEstimate()}>
              <Plus /> New estimate
            </Link>
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <div className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          <TabsList className="h-10">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="px-3">
                {t.label}
                {!isPending && (
                  <span className="text-muted-foreground tabular text-xs">{count(t.value)}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="mt-2">
            {isError ? (
              <ErrorState onRetry={() => refetch()} />
            ) : (
              <EstimateList
                isPending={isPending}
                estimates={
                  t.value === 'all' ? estimates : estimates.filter((e) => e.status === t.value)
                }
                filtered={t.value !== 'all'}
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}

function EstimateList({
  estimates,
  isPending,
  filtered,
}: {
  estimates: Estimate[]
  isPending: boolean
  filtered: boolean
}) {
  return (
    <div className="bg-card overflow-hidden rounded-lg border">
      <div
        aria-hidden
        className={`bg-muted/40 text-muted-foreground hidden gap-4 border-b px-4 py-2.5 text-xs font-medium lg:grid ${COLS}`}
      >
        <span>Estimate</span>
        <span>Vehicle</span>
        <span>Approval</span>
        <span>Sent</span>
        <span className="text-right">Total</span>
        <span>Status</span>
      </div>
      {isPending ? (
        <ListSkeleton />
      ) : estimates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={filtered ? 'Nothing here' : 'No estimates yet'}
          description={
            filtered
              ? 'No estimates have this status right now.'
              : 'Build one from a job after inspection. The customer approves it on their link.'
          }
          action={
            !filtered && (
              <Button asChild>
                <Link to={href.newEstimate()}>
                  <Plus /> New estimate
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <ul className="divide-y">
          {estimates.map((e) => (
            <li key={e.id}>
              <EstimateRow estimate={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EstimateRow({ estimate: e }: { estimate: Estimate }) {
  const { approved, total } = countApprovals(e.items)
  const amount = computeTotals(e.items).total
  return (
    <Link
      to={href.estimate(e.id)}
      className={`hover:bg-muted/30 focus-visible:ring-ring grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset ${COLS}`}
    >
      <div className="min-w-0">
        <p className="tabular font-medium">{e.number}</p>
        <p className="text-muted-foreground truncate">{e.customerName}</p>
      </div>
      <div className="justify-self-end lg:justify-self-start">
        <RegPlate value={e.regNumber} />
      </div>
      <p className="text-muted-foreground tabular">
        {e.status === 'draft' ? 'Not sent yet' : `${approved} of ${total} approved`}
      </p>
      <p className="text-muted-foreground hidden lg:block">
        {e.sentAt ? <time dateTime={e.sentAt}>{timeAgo(e.sentAt)}</time> : '–'}
      </p>
      <p className="tabular justify-self-end font-medium">{formatInr(amount)}</p>
      <div className="col-span-2 flex items-center justify-between lg:col-span-1">
        <EstimateStatusBadge status={e.status} />
        {e.sentAt && (
          <span className="text-muted-foreground text-xs lg:hidden">Sent {timeAgo(e.sentAt)}</span>
        )}
      </div>
    </Link>
  )
}
