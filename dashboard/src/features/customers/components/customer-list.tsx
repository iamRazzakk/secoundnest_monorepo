import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RegPlate } from '@/components/shared/reg-plate'
import { href } from '@/config/routes'
import { formatDate, formatPhone } from '@/lib/format'
import type { CustomerSummary } from '../types'

function Vehicles({ customer }: { customer: CustomerSummary }) {
  if (customer.vehicles.length === 0) {
    return <span className="text-muted-foreground text-xs">No vehicle yet</span>
  }
  return (
    <span className="flex flex-wrap gap-1.5">
      {customer.vehicles.map((v) => (
        <RegPlate key={v.id} value={v.regNumber} />
      ))}
    </span>
  )
}

/** Desktop: a table. Phones: stacked rows that each open the customer. */
export function CustomerList({ customers }: { customers: CustomerSummary[] }) {
  return (
    <>
      <ul className="bg-card divide-y overflow-hidden rounded-lg border md:hidden">
        {customers.map((c) => (
          <li key={c.id}>
            <Link
              to={href.customer(c.id)}
              className="hover:bg-muted/30 focus-visible:bg-muted/40 flex items-center gap-3 px-4 py-3 outline-none"
            >
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{c.name}</span>
                  <span className="text-muted-foreground tabular shrink-0 text-xs">
                    {c.lastVisitAt ? formatDate(c.lastVisitAt) : 'No visits'}
                  </span>
                </span>
                <span className="text-muted-foreground tabular block text-sm">
                  {formatPhone(c.phone)}
                </span>
                <Vehicles customer={c} />
              </span>
              <ChevronRight className="text-muted-foreground size-4 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="bg-card hidden overflow-hidden rounded-lg border md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground border-b text-left text-xs">
            <tr>
              <th className="px-4 py-2.5 font-medium">Customer</th>
              <th className="px-4 py-2.5 font-medium">Phone</th>
              <th className="px-4 py-2.5 font-medium">Vehicles</th>
              <th className="px-4 py-2.5 font-medium">Last visit</th>
              <th className="px-4 py-2.5 text-right font-medium">Jobs</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {customers.map((c) => (
              <tr
                key={c.id}
                className="hover:bg-muted/30 focus-within:bg-muted/30 relative transition-colors"
              >
                <td className="px-4 py-3">
                  {/* The link covers the whole row, so any click opens the customer. */}
                  <Link
                    to={href.customer(c.id)}
                    className="font-medium outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {c.name}
                  </Link>
                </td>
                <td className="text-muted-foreground tabular px-4 py-3 whitespace-nowrap">
                  {formatPhone(c.phone)}
                </td>
                <td className="px-4 py-3">
                  <Vehicles customer={c} />
                </td>
                <td className="text-muted-foreground tabular px-4 py-3 whitespace-nowrap">
                  {c.lastVisitAt ? formatDate(c.lastVisitAt) : '–'}
                </td>
                <td className="tabular px-4 py-3 text-right">{c.totalJobs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
