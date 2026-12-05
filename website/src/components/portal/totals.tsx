import { formatINR, type LineAmounts } from '@/lib/domain/money'
import { cn } from '@/lib/utils'

/** Subtotal, CGST, SGST and total, right-aligned with tabular figures. */
export function Totals({
  amounts,
  totalLabel = 'Total',
  className,
}: {
  amounts: LineAmounts
  totalLabel?: string
  className?: string
}) {
  return (
    <dl className={cn('space-y-1.5 text-sm tabular-nums', className)}>
      <Row label="Subtotal" value={formatINR(amounts.taxable)} />
      <Row label="CGST" value={formatINR(amounts.cgst)} />
      <Row label="SGST" value={formatINR(amounts.sgst)} />
      <div className="flex items-baseline justify-between border-t pt-2 text-base font-semibold">
        <dt>{totalLabel}</dt>
        <dd>{formatINR(amounts.total)}</dd>
      </div>
    </dl>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-muted-foreground flex justify-between">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
