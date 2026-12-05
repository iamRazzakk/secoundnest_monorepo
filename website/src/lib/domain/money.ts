import type { Paise, PricedItem } from '@/types/portal'

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
const rupeesPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** ₹ with Indian digit grouping: 123456 paise -> "₹1,234.56", 250000 -> "₹2,500". */
export function formatINR(paise: Paise): string {
  return paise % 100 === 0 ? rupees.format(paise / 100) : rupeesPaise.format(paise / 100)
}

export interface LineAmounts {
  taxable: Paise
  cgst: Paise
  sgst: Paise
  total: Paise
}

export function lineAmounts(item: Pick<PricedItem, 'qty' | 'unitPrice' | 'gstRate'>): LineAmounts {
  const taxable = Math.round(item.qty * item.unitPrice)
  const tax = Math.round((taxable * item.gstRate) / 100)
  const cgst = Math.floor(tax / 2)
  const sgst = tax - cgst
  return { taxable, cgst, sgst, total: taxable + tax }
}

export function sumAmounts(
  items: Pick<PricedItem, 'qty' | 'unitPrice' | 'gstRate'>[],
): LineAmounts {
  return items.reduce<LineAmounts>(
    (acc, item) => {
      const line = lineAmounts(item)
      return {
        taxable: acc.taxable + line.taxable,
        cgst: acc.cgst + line.cgst,
        sgst: acc.sgst + line.sgst,
        total: acc.total + line.total,
      }
    },
    { taxable: 0, cgst: 0, sgst: 0, total: 0 },
  )
}
