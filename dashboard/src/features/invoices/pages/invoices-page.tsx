import { formatInr } from '@/lib/domain'
import { Receipt } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { RegPlate } from '@/components/shared/reg-plate'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { href, paths } from '@/config/routes'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/shared/states'
import { formatDate } from '@/lib/format'
import { InvoiceStatusBadge } from '../components/invoice-status'
import { useInvoices, useInvoiceSummary } from '../hooks'
import type { Invoice } from '../types'
import { balanceDue, formatInrWhole } from '../utils'

type Tab = 'all' | 'unpaid' | 'paid'
const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
]
const matches = (tab: Tab, i: Invoice) =>
  tab === 'all' || (tab === 'paid' ? i.status === 'paid' : i.status !== 'paid')

const COLS = 'lg:grid-cols-[9rem_minmax(0,1fr)_8.5rem_7rem_8rem_9rem]'

/** M8: invoices and what is still to be collected. */
export default function InvoicesPage() {
  const [tab, setTab] = useState<Tab>('all')
  const { data: invoices = [], isPending, isError, refetch } = useInvoices()
  const summary = useInvoiceSummary()
  const s = summary.data

  return (
    <>
      <PageHeader
        title="Invoices"
        description="Final bills from approved estimates, and their payments."
        actions={
          <Button asChild variant="outline">
            <Link to={paths.garage.estimates}>Go to estimates</Link>
          </Button>
        }
      />

      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="bg-card col-span-2 rounded-lg border p-4 sm:col-span-1">
          <dt className="text-muted-foreground text-xs">Outstanding</dt>
          <dd className="tabular mt-1 text-2xl font-semibold">
            {s ? formatInrWhole(s.outstandingPaise) : '–'}
          </dd>
          {s && (
            <dd className="text-muted-foreground mt-0.5 text-xs">
              across {s.unpaidCount} {s.unpaidCount === 1 ? 'invoice' : 'invoices'}
            </dd>
          )}
        </div>
        <div className="bg-card rounded-lg border p-4">
          <dt className="text-muted-foreground text-xs">Collected this month</dt>
          <dd className="tabular mt-1 text-2xl font-semibold">
            {s ? formatInrWhole(s.collectedThisMonthPaise) : '–'}
          </dd>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <dt className="text-muted-foreground text-xs">Invoices</dt>
          <dd className="tabular mt-1 text-2xl font-semibold">{s ? s.count : '–'}</dd>
        </div>
      </dl>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="h-10">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="px-3">
              {t.label}
              {!isPending && (
                <span className="text-muted-foreground tabular text-xs">
                  {invoices.filter((i) => matches(t.value, i)).length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="mt-2">
            {isError ? (
              <ErrorState onRetry={() => refetch()} />
            ) : (
              <div className="bg-card overflow-hidden rounded-lg border">
                <div
                  aria-hidden
                  className={`bg-muted/40 text-muted-foreground hidden gap-4 border-b px-4 py-2.5 text-xs font-medium lg:grid ${COLS}`}
                >
                  <span>Invoice</span>
                  <span>Customer</span>
                  <span>Vehicle</span>
                  <span>Date</span>
                  <span className="text-right">Amount</span>
                  <span>Status</span>
                </div>
                {isPending ? (
                  <ListSkeleton />
                ) : invoices.filter((i) => matches(t.value, i)).length === 0 ? (
                  <EmptyState
                    icon={Receipt}
                    title={t.value === 'all' ? 'No invoices yet' : 'Nothing here'}
                    description={
                      t.value === 'all'
                        ? 'Create one from an estimate once the customer approves items.'
                        : t.value === 'unpaid'
                          ? 'Every invoice is paid.'
                          : 'No paid invoices yet.'
                    }
                  />
                ) : (
                  <ul className="divide-y">
                    {invoices
                      .filter((i) => matches(t.value, i))
                      .map((i) => (
                        <li key={i.id}>
                          <InvoiceRow invoice={i} />
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}

function InvoiceRow({ invoice: i }: { invoice: Invoice }) {
  const balance = balanceDue(i)
  return (
    <Link
      to={href.invoice(i.id)}
      className={`hover:bg-muted/30 focus-visible:ring-ring grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset ${COLS}`}
    >
      <p className="tabular font-medium">{i.number}</p>
      <p className="tabular justify-self-end font-medium lg:order-last lg:hidden">
        {formatInr(i.totalPaise)}
      </p>
      <p className="text-muted-foreground lg:text-foreground truncate">{i.customerName}</p>
      <div className="justify-self-end lg:justify-self-start">
        <RegPlate value={i.regNumber} />
      </div>
      <p className="text-muted-foreground hidden lg:block">{formatDate(i.createdAt)}</p>
      <div className="hidden text-right lg:block">
        <p className="tabular font-medium">{formatInr(i.totalPaise)}</p>
        {i.status === 'partially_paid' && (
          <p className="text-muted-foreground tabular text-xs">{formatInr(balance)} due</p>
        )}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-2 lg:col-span-1">
        <InvoiceStatusBadge status={i.status} />
        {i.status === 'partially_paid' && (
          <span className="text-muted-foreground tabular text-xs lg:hidden">
            {formatInr(balance)} due
          </span>
        )}
      </div>
    </Link>
  )
}
