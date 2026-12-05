import { CircleCheck, Download, FileClock, Star } from 'lucide-react'
import Link from 'next/link'
import { EmptyState } from '@/components/portal/empty-state'
import { LineItems } from '@/components/portal/line-items'
import { PageHeading } from '@/components/portal/page-heading'
import { PayPanel } from '@/components/portal/pay-panel'
import { Totals } from '@/components/portal/totals'
import { Button } from '@/components/ui/button'
import { formatDate, formatDateTime } from '@/lib/domain/format'
import { formatINR, sumAmounts } from '@/lib/domain/money'
import { getInvoice, getPortal, getRating, paymentMode } from '@/lib/portal'

export const metadata = { title: 'Invoice' }

/** M8/M9: final invoice, Razorpay payment, PDF receipt. */
export default async function PortalInvoicePage({ params }: PageProps<'/j/[token]/invoice'>) {
  const { token } = await params
  const [view, portal, rating] = await Promise.all([
    getInvoice(token),
    getPortal(token),
    getRating(token),
  ])
  const base = `/j/${token}`

  if (!view.issued) {
    const soFar = sumAmounts(view.approvedSoFar)
    return (
      <>
        <PageHeading title="Invoice" />
        <EmptyState icon={FileClock} title="Your final invoice isn't ready yet">
          It appears here, and on WhatsApp, when the work on your car is done. You can pay by UPI or
          card right from this page.
        </EmptyState>
        {view.approvedSoFar.length > 0 && (
          <section aria-labelledby="sofar-heading" className="bg-card mt-5 rounded-lg border p-4">
            <h2 id="sofar-heading" className="font-semibold">
              Approved so far
            </h2>
            <p className="text-muted-foreground mb-3 text-sm">
              A running total of the work you have approved. The final invoice may differ if you add
              or approve more.
            </p>
            <LineItems items={view.approvedSoFar} />
            <Totals amounts={soFar} totalLabel="Running total" className="mt-3" />
          </section>
        )}
      </>
    )
  }

  const { invoice } = view
  const amounts = sumAmounts(invoice.items)
  const paid = invoice.status === 'paid' && invoice.payment

  return (
    <div className="space-y-5">
      {paid ? (
        <section
          aria-labelledby="paid-heading"
          className="border-success/40 bg-success/10 rounded-lg border p-5"
        >
          <CircleCheck className="text-success size-10" aria-hidden />
          <h1 id="paid-heading" className="mt-2 text-sm font-medium">
            Payment successful
          </h1>
          <p className="text-4xl font-semibold tracking-tight tabular-nums">
            {formatINR(invoice.payment!.amount)}
          </p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Payment ID</dt>
            <dd className="font-mono break-all">{invoice.payment!.id}</dd>
            <dt className="text-muted-foreground">Paid by</dt>
            <dd>{invoice.payment!.method === 'upi' ? 'UPI' : 'Card'}</dd>
            <dt className="text-muted-foreground">Paid on</dt>
            <dd className="tabular-nums">{formatDateTime(invoice.payment!.paidAt)}</dd>
          </dl>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button asChild size="xl">
              <Link href={`${base}/receipt`}>
                <Download aria-hidden /> Download PDF receipt
              </Link>
            </Button>
            {!rating && (
              <Button asChild variant="outline" size="xl">
                <Link href={`${base}/rate`}>
                  <Star aria-hidden /> Rate your visit
                </Link>
              </Button>
            )}
          </div>
        </section>
      ) : (
        <section aria-labelledby="due-heading">
          <h1 id="due-heading" className="text-muted-foreground text-sm font-medium">
            Amount due
          </h1>
          <p className="text-5xl font-semibold tracking-tight tabular-nums">
            {formatINR(amounts.total)}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Invoice {invoice.number} · {formatDate(invoice.issuedAt)} · incl. GST
          </p>
        </section>
      )}

      <section aria-labelledby="items-heading" className="bg-card rounded-lg border p-4">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="items-heading" className="font-semibold">
            Invoice {invoice.number}
          </h2>
          <span className="text-muted-foreground text-xs">{portal.garage.name}</span>
        </div>
        <LineItems items={invoice.items} />
        <Totals amounts={amounts} className="mt-3" totalLabel={paid ? 'Total paid' : 'Total due'} />
        {portal.garage.gstin && (
          <p className="text-muted-foreground mt-3 text-xs">GSTIN {portal.garage.gstin}</p>
        )}
      </section>

      {!paid && (
        <PayPanel
          token={token}
          amount={amounts.total}
          mode={paymentMode()}
          garageName={portal.garage.name}
          brandColor={portal.garage.brandColor}
          description={`Invoice ${invoice.number}`}
        />
      )}
    </div>
  )
}
