import { formatInr } from '@/lib/domain'
import { cn } from '@/lib/utils'
import type { Totals } from '../utils'

/** Subtotal, CGST, SGST, grand total. CGST and SGST are each half the item rate. */
export function TotalsSummary({ totals, className }: { totals: Totals; className?: string }) {
  const singleRate = totals.byRate.length === 1 ? totals.byRate[0].rate / 2 : null
  return (
    <dl className={cn('space-y-2 text-sm', className)}>
      <Row label="Subtotal" value={totals.subtotal} />
      <Row label={singleRate !== null ? `CGST ${singleRate}%` : 'CGST'} value={totals.cgst} />
      <Row label={singleRate !== null ? `SGST ${singleRate}%` : 'SGST'} value={totals.sgst} />
      <div className="flex items-baseline justify-between gap-4 border-t pt-2">
        <dt className="font-medium">Total</dt>
        <dd className="tabular text-lg font-semibold">{formatInr(totals.total)}</dd>
      </div>
    </dl>
  )
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular">{formatInr(value)}</dd>
    </div>
  )
}
