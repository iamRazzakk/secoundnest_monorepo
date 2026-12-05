import { formatINR, lineAmounts } from '@/lib/domain/money'
import type { PricedItem } from '@/types/portal'

const KIND: Record<PricedItem['kind'], string> = {
  part: 'Part',
  labour: 'Labour',
  addon: 'Add-on',
  quote: 'Extra repair',
}

/** Item list for invoices and running totals: name, kind, qty × rate, GST, line total. */
export function LineItems({ items }: { items: PricedItem[] }) {
  return (
    <ul className="divide-y text-sm">
      {items.map((item) => {
        const line = lineAmounts(item)
        return (
          <li key={item.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
            <div className="min-w-0">
              <p className="font-medium">{item.name}</p>
              <p className="text-muted-foreground text-xs tabular-nums">
                {KIND[item.kind]} · {item.qty} × {formatINR(item.unitPrice)} · GST {item.gstRate}%
              </p>
            </div>
            <span className="shrink-0 tabular-nums">{formatINR(line.taxable)}</span>
          </li>
        )
      })}
    </ul>
  )
}
