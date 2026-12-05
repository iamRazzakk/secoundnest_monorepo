import { ArrowLeft, FileClock } from 'lucide-react'
import Link from 'next/link'
import { EmptyState } from '@/components/portal/empty-state'
import { PrintButton } from '@/components/portal/print-button'
import { Totals } from '@/components/portal/totals'
import { Button } from '@/components/ui/button'
import { formatDate, formatDateTime, formatPhone } from '@/lib/domain/format'
import { formatRegNumber } from '@/lib/domain/vehicle'
import { formatINR, lineAmounts, sumAmounts } from '@/lib/domain/money'
import { getInvoice, getPortal } from '@/lib/portal'

export const metadata = { title: 'Receipt' }

/** M8: printable payment receipt. "Download PDF" opens the print dialog (Save as PDF). */
export default async function PortalReceiptPage({ params }: PageProps<'/j/[token]/receipt'>) {
  const { token } = await params
  const [view, portal] = await Promise.all([getInvoice(token), getPortal(token)])
  const base = `/j/${token}`

  if (!view.issued || view.invoice.status !== 'paid' || !view.invoice.payment) {
    return (
      <EmptyState
        icon={FileClock}
        title="No receipt yet"
        action={
          <Button asChild size="xl">
            <Link href={`${base}/invoice`}>Go to invoice</Link>
          </Button>
        }
      >
        Your receipt is available here as soon as the invoice is paid.
      </EmptyState>
    )
  }

  const { invoice } = view
  const payment = invoice.payment!
  const amounts = sumAmounts(invoice.items)
  const { garage, vehicle, customer, job } = portal

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Button asChild variant="ghost" className="-ml-3">
          <Link href={`${base}/invoice`}>
            <ArrowLeft aria-hidden /> Invoice
          </Link>
        </Button>
      </div>

      <article
        aria-label="Payment receipt"
        className="bg-card text-card-foreground rounded-lg border p-5 sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black"
      >
        <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
          <div>
            <p className="text-primary text-lg font-semibold print:text-black">{garage.name}</p>
            <p className="text-muted-foreground max-w-xs text-sm print:text-neutral-600">
              {garage.address}
            </p>
            <p className="text-muted-foreground text-sm print:text-neutral-600">
              {formatPhone(garage.advisorPhone)}
              {garage.gstin && <> · GSTIN {garage.gstin}</>}
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-xl font-semibold">Payment receipt</h1>
            <p className="text-muted-foreground text-sm tabular-nums print:text-neutral-600">
              {invoice.number} · {formatDate(payment.paidAt)}
            </p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-b py-4 text-sm">
          <Field label="Billed to" value={customer.name} />
          <Field
            label="Vehicle"
            value={`${formatRegNumber(vehicle.regNumber)} · ${vehicle.makeModel}`}
          />
          <Field label="Job" value={job.number} />
          <Field label="Paid by" value={payment.method === 'upi' ? 'UPI' : 'Card'} />
          <Field label="Payment ID" value={payment.id} mono />
          <Field label="Paid on" value={formatDateTime(payment.paidAt)} />
        </dl>

        <table className="w-full border-b text-sm tabular-nums">
          <caption className="sr-only">Items</caption>
          <thead>
            <tr className="text-muted-foreground text-left text-xs print:text-neutral-600">
              <th scope="col" className="py-2 font-medium">
                Item
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                Qty
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                GST
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-t align-top">
                <td className="py-2 pr-2">{item.name}</td>
                <td className="py-2 text-right">{item.qty}</td>
                <td className="py-2 text-right">{item.gstRate}%</td>
                <td className="py-2 text-right">{formatINR(lineAmounts(item).taxable)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs pt-4">
          <Totals amounts={amounts} totalLabel="Amount paid" />
        </div>

        <p className="text-muted-foreground mt-6 text-xs print:text-neutral-600">
          Payment received with thanks. This is a computer-generated receipt and needs no signature.
        </p>
      </article>

      <div className="print:hidden">
        <PrintButton />
        <p className="text-muted-foreground mt-2 text-center text-xs">
          Choose &ldquo;Save as PDF&rdquo; in the print window to keep a copy.
        </p>
      </div>
    </div>
  )
}

function Field({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground text-xs print:text-neutral-600">{label}</dt>
      <dd className={mono ? 'font-mono text-[13px] break-all' : 'font-medium'}>{value}</dd>
    </div>
  )
}
