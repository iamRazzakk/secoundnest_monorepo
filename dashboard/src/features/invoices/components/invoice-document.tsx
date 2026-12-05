import { formatInr, formatRegNumber } from '@/lib/domain'
import {
  amountInWords,
  computeTotals,
  DEFAULT_HSN,
  LINE_ITEM_TYPE_LABELS,
  lineAmount,
} from '@/features/estimates/utils'
import { formatDate, formatDateTime } from '@/lib/format'
import { useBilling, useGarageProfile } from '@/features/settings/hooks'
import type { Invoice } from '../types'
import { balanceDue, PAYMENT_METHOD_LABELS } from '../utils'
import { InvoiceStatusBadge } from './invoice-status'

/** Tax invoice (M8). Same markup on screen and on paper; `print:` variants tidy it for A4. */
export function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const totals = computeTotals(invoice.items)
  const balance = balanceDue(invoice)
  const lastPayment = invoice.payments.at(-1)
  const { data: garage } = useGarageProfile()
  const { data: billing } = useBilling()

  return (
    <article
      aria-label={`Invoice ${invoice.number}`}
      className="bg-card rounded-lg border p-4 text-sm sm:p-8 print:rounded-none print:border-0 print:bg-transparent print:p-0 print:text-xs"
    >
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:justify-between print:flex-row print:justify-between">
        <div>
          <p className="text-lg font-semibold">{garage?.name ?? ''}</p>
          <p className="text-muted-foreground">{garage?.address ?? ''}</p>
          <p className="text-muted-foreground">
            {garage ? `+91 ${garage.advisorPhone.replace(/(d{5})(d{5})/, '$1 $2')}` : ''}
          </p>
          <p className="mt-1">
            <span className="text-muted-foreground">GSTIN </span>
            <span className="font-mono">{billing?.gstin ?? ''}</span>
          </p>
        </div>
        <div className="sm:text-right print:text-right">
          <h2 className="text-lg font-semibold">Tax invoice</h2>
          <p className="tabular font-medium">{invoice.number}</p>
          <p className="text-muted-foreground">Date {formatDate(invoice.createdAt)}</p>
          <div className="mt-2 sm:flex sm:justify-end print:hidden">
            <InvoiceStatusBadge status={invoice.status} />
          </div>
          <p className="hidden font-medium print:block">
            {invoice.status === 'paid' ? 'PAID' : `Balance due ${formatInr(balance)}`}
          </p>
        </div>
      </header>

      <div className="grid gap-4 border-b py-5 sm:grid-cols-2 print:grid-cols-2">
        <div>
          <p className="text-muted-foreground text-xs">Bill to</p>
          <p className="font-medium">{invoice.customerName}</p>
          <p className="text-muted-foreground tabular">+91 {invoice.customerPhone}</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Vehicle</p>
          <p className="font-mono font-medium">{formatRegNumber(invoice.regNumber)}</p>
          <p className="text-muted-foreground capitalize">{invoice.vehicleType.toUpperCase()}</p>
        </div>
      </div>

      {/* Items: table from sm and on paper, stacked rows on phones */}
      <table className="mt-5 hidden w-full sm:table print:table">
        <thead className="text-muted-foreground border-b text-left text-xs">
          <tr>
            <th scope="col" className="w-8 pb-2 font-medium">
              #
            </th>
            <th scope="col" className="pb-2 font-medium">
              Description
            </th>
            <th scope="col" className="pb-2 font-medium">
              HSN/SAC
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Qty
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Rate
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              GST
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Taxable value
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {invoice.items.map((item, i) => (
            <tr key={item.id} className="break-inside-avoid">
              <td className="text-muted-foreground tabular py-2">{i + 1}</td>
              <td className="py-2">
                {item.description}
                <span className="text-muted-foreground block text-xs">
                  {LINE_ITEM_TYPE_LABELS[item.type]}
                </span>
              </td>
              <td className="tabular py-2 font-mono text-xs">
                {item.hsn ?? DEFAULT_HSN[item.type]}
              </td>
              <td className="tabular py-2 text-right">{item.qty}</td>
              <td className="tabular py-2 text-right">{formatInr(item.unitPricePaise)}</td>
              <td className="tabular py-2 text-right">{item.gstRate}%</td>
              <td className="tabular py-2 text-right">{formatInr(lineAmount(item))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-5 divide-y sm:hidden print:hidden">
        {invoice.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p>{item.description}</p>
              <p className="text-muted-foreground tabular text-xs">
                {item.qty} × {formatInr(item.unitPricePaise)} · GST {item.gstRate}% · HSN/SAC{' '}
                {item.hsn ?? DEFAULT_HSN[item.type]}
              </p>
            </div>
            <p className="tabular shrink-0">{formatInr(lineAmount(item))}</p>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-6 border-t pt-5 sm:grid-cols-[minmax(0,1fr)_16rem] print:grid-cols-[minmax(0,1fr)_16rem]">
        <table className="w-full self-start text-xs">
          <caption className="text-muted-foreground mb-2 text-left">Tax summary</caption>
          <thead className="text-muted-foreground text-left">
            <tr>
              <th scope="col" className="pb-1 font-medium">
                Rate
              </th>
              <th scope="col" className="pb-1 text-right font-medium">
                Taxable
              </th>
              <th scope="col" className="pb-1 text-right font-medium">
                CGST
              </th>
              <th scope="col" className="pb-1 text-right font-medium">
                SGST
              </th>
            </tr>
          </thead>
          <tbody>
            {totals.byRate.map((r) => {
              const cgst = Math.round(r.gst / 2)
              return (
                <tr key={r.rate}>
                  <td className="tabular py-0.5">{r.rate}%</td>
                  <td className="tabular py-0.5 text-right">{formatInr(r.taxable)}</td>
                  <td className="tabular py-0.5 text-right">
                    {formatInr(cgst)} <span className="text-muted-foreground">@{r.rate / 2}%</span>
                  </td>
                  <td className="tabular py-0.5 text-right">
                    {formatInr(r.gst - cgst)}{' '}
                    <span className="text-muted-foreground">@{r.rate / 2}%</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <dl className="space-y-1.5">
          {(
            [
              ['Subtotal', totals.subtotal],
              ['CGST', totals.cgst],
              ['SGST', totals.sgst],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular">{formatInr(value)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t pt-1.5 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular">{formatInr(totals.total)}</dd>
          </div>
          {invoice.paidPaise > 0 && (
            <>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Paid</dt>
                <dd className="tabular">{formatInr(invoice.paidPaise)}</dd>
              </div>
              <div className="flex justify-between gap-4 font-medium">
                <dt>Balance due</dt>
                <dd className="tabular">{formatInr(balance)}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      <p className="text-muted-foreground mt-5 text-xs">
        <span className="text-foreground font-medium">Amount in words: </span>
        {amountInWords(totals.total)}
      </p>

      {/* Receipt details only on paper; the screen shows the payment panel instead. */}
      {lastPayment && (
        <p className="mt-3 hidden text-xs print:block">
          Payment received:{' '}
          {invoice.payments
            .map(
              (p) =>
                `${formatInr(p.amountPaise)} via ${PAYMENT_METHOD_LABELS[p.method]}${p.razorpayPaymentId ? ` (${p.razorpayPaymentId})` : ''} on ${formatDateTime(p.paidAt)}`,
            )
            .join('; ')}
        </p>
      )}

      <footer className="text-muted-foreground mt-6 border-t pt-3 text-xs">
        Intra-state supply. This is a computer-generated invoice and needs no signature.
      </footer>
    </article>
  )
}
