import { formatInr } from '@/lib/domain'
import type { EstimateItem } from '../types'
import { computeTotals, countApprovals, LINE_ITEM_TYPE_LABELS, lineAmount } from '../utils'
import { ApprovalBadge } from './estimate-status'

/** Read-only items with the customer's per-item decision. */
export function EstimateItems({
  items,
  showApproval,
}: {
  items: EstimateItem[]
  showApproval: boolean
}) {
  return (
    <section
      aria-labelledby="estimate-items-h"
      className="bg-card overflow-hidden rounded-lg border"
    >
      <div className="flex items-baseline justify-between gap-4 border-b px-4 py-3">
        <h2 id="estimate-items-h" className="text-sm font-semibold">
          Items
        </h2>
        {showApproval && (
          <span className="text-muted-foreground tabular text-sm">
            {countApprovals(items).approved} of {items.length} approved
          </span>
        )}
      </div>
      <div
        aria-hidden
        className="text-muted-foreground bg-muted/40 hidden grid-cols-[minmax(0,1fr)_6rem_4rem_7rem_7.5rem] gap-3 border-b px-4 py-2 text-xs font-medium lg:grid"
      >
        <span>Description</span>
        <span className="text-right">Qty × price</span>
        <span className="text-right">GST</span>
        <span className="text-right">Amount</span>
        <span>{showApproval ? 'Customer' : ''}</span>
      </div>
      <ul className="divide-y">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 px-4 py-3 text-sm lg:grid-cols-[minmax(0,1fr)_6rem_4rem_7rem_7.5rem] lg:items-center"
          >
            <div className="min-w-0">
              <p className="font-medium">{item.description}</p>
              <p className="text-muted-foreground text-xs">{LINE_ITEM_TYPE_LABELS[item.type]}</p>
            </div>
            <p className="text-muted-foreground tabular col-start-1 text-xs lg:col-start-auto lg:text-right lg:text-sm">
              <span className="lg:hidden">Qty </span>
              {item.qty} × {formatInr(item.unitPricePaise)}
              <span className="lg:hidden"> · GST {item.gstRate}%</span>
            </p>
            <p className="tabular hidden text-right lg:block">{item.gstRate}%</p>
            <p className="tabular col-start-2 row-start-1 text-right font-medium lg:col-start-auto lg:row-start-auto">
              {formatInr(lineAmount(item))}
            </p>
            <div className="col-start-2 row-start-2 justify-self-end lg:col-start-auto lg:row-start-auto lg:justify-self-start">
              {showApproval && <ApprovalBadge approval={item.approval} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Totals for approved items next to the full estimate. */
export function ApprovedVsFullTotals({ items }: { items: EstimateItem[] }) {
  const full = computeTotals(items)
  const approved = computeTotals(items.filter((i) => i.approval === 'approved'))
  const rows: [string, number, number][] = [
    ['Subtotal', approved.subtotal, full.subtotal],
    ['CGST', approved.cgst, full.cgst],
    ['SGST', approved.sgst, full.sgst],
  ]
  return (
    <section aria-labelledby="totals-h" className="bg-card rounded-lg border p-4">
      <h2 id="totals-h" className="mb-3 text-sm font-semibold">
        Totals
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-muted-foreground text-xs">
            <th scope="col" className="pb-2 text-left font-medium">
              <span className="sr-only">Line</span>
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Approved
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Full estimate
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, a, f]) => (
            <tr key={label}>
              <th scope="row" className="text-muted-foreground py-1 text-left font-normal">
                {label}
              </th>
              <td className="tabular py-1 text-right">{formatInr(a)}</td>
              <td className="tabular text-muted-foreground py-1 text-right">{formatInr(f)}</td>
            </tr>
          ))}
          <tr className="border-t">
            <th scope="row" className="pt-2 text-left font-medium">
              Total
            </th>
            <td className="tabular pt-2 text-right text-base font-semibold">
              {formatInr(approved.total)}
            </td>
            <td className="tabular text-muted-foreground pt-2 text-right">
              {formatInr(full.total)}
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}
