import { formatInr } from '@/lib/domain'
import type { ReactNode } from 'react'
import { useWatch } from 'react-hook-form'
import { StickyFooter } from '@/components/shared/sticky-footer'
import type { LineItemsForm } from '../hooks'
import { previewLineItem } from '../schemas'
import { computeTotals } from '../utils'
import { LineItemsEditor } from './line-items-editor'
import { TotalsSummary } from './totals-summary'

/**
 * Line-item editor with live totals. Desktop: totals panel sticks beside the items and holds the
 * actions. Phone: totals sit below the items and a slim bar keeps the total + main action in reach.
 */
export function ItemsWithTotals({
  form,
  actions,
  barActions,
  children,
}: {
  form: LineItemsForm
  /** Buttons in the desktop totals panel. */
  actions: ReactNode
  /** Compact buttons for the phone bar. */
  barActions: ReactNode
  /** Extra content above the items (e.g. the job). */
  children?: ReactNode
}) {
  const rows = useWatch({ control: form.control, name: 'items' })
  const totals = computeTotals((rows ?? []).map(previewLineItem))

  return (
    <div className="grid gap-6 pb-10 md:pb-0 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start">
      <div className="min-w-0 space-y-6">
        {children}
        <LineItemsEditor form={form} />
      </div>

      <aside aria-label="Totals" className="xl:sticky xl:top-6">
        <div className="bg-card rounded-lg border p-4">
          <h2 className="mb-3 text-sm font-semibold">Totals</h2>
          <TotalsSummary totals={totals} />
          <p className="text-muted-foreground mt-3 text-xs">
            Intra-state supply: GST is split equally into CGST and SGST.
          </p>
          <div className="mt-4 hidden gap-2 md:grid">{actions}</div>
        </div>
      </aside>

      <StickyFooter className="md:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">Total incl. GST</p>
          <p className="tabular truncate font-semibold" aria-live="polite">
            {formatInr(totals.total)}
          </p>
        </div>
        {barActions}
      </StickyFooter>
    </div>
  )
}
