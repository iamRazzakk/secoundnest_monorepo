import { z } from 'zod'
import type { LineItem, LineItemType } from './types'
import {
  DEFAULT_GST_RATES,
  GST_RATE_OPTIONS,
  LINE_ITEM_TYPES,
  paiseToRupeesInput,
  parseQty,
  rupeesToPaise,
} from './utils'

/**
 * Form rows hold raw text exactly as typed; the schema turns rupees into integer paise once,
 * on submit. `itemId` (not `id`) because useFieldArray reserves `id` for its own keys.
 */
export const lineItemSchema = z
  .object({
    itemId: z.string(),
    type: z.enum(LINE_ITEM_TYPES),
    description: z
      .string()
      .trim()
      .min(2, 'Describe the item')
      .max(120, 'Keep it under 120 characters'),
    qty: z.string().refine((v) => parseQty(v) !== null, 'Enter a quantity above 0'),
    unitPrice: z.string().refine((v) => rupeesToPaise(v) !== null, 'Enter a price in ₹'),
    gstRate: z
      .string()
      .refine(
        (v) => (GST_RATE_OPTIONS as readonly number[]).includes(Number(v)),
        'Pick a GST rate',
      ),
  })
  .transform((v): Omit<LineItem, 'id'> & { id?: string } => ({
    id: v.itemId || undefined,
    type: v.type,
    description: v.description,
    qty: parseQty(v.qty) ?? 0,
    unitPricePaise: rupeesToPaise(v.unitPrice) ?? 0,
    gstRate: Number(v.gstRate),
  }))

export const lineItemsFormSchema = z.object({
  items: z.array(lineItemSchema).min(1, 'Add at least one item'),
})

export type LineItemInput = z.input<typeof lineItemSchema>
export type LineItemsFormInput = z.input<typeof lineItemsFormSchema>
export type LineItemsFormOutput = z.output<typeof lineItemsFormSchema>

export const emptyLineItem = (type: LineItemType): LineItemInput => ({
  itemId: '',
  type,
  description: '',
  qty: '1',
  unitPrice: '',
  gstRate: String(DEFAULT_GST_RATES[type]),
})

export const toLineItemInput = (item: LineItem): LineItemInput => ({
  itemId: item.id,
  type: item.type,
  description: item.description,
  qty: String(item.qty),
  unitPrice: paiseToRupeesInput(item.unitPricePaise),
  gstRate: String(item.gstRate),
})

/** Lenient parse for the live totals while typing: invalid fields count as 0. */
export const previewLineItem = (row: Partial<LineItemInput> | undefined) => ({
  qty: parseQty(row?.qty ?? '') ?? 0,
  unitPricePaise: rupeesToPaise(row?.unitPrice ?? '') ?? 0,
  gstRate: Number(row?.gstRate) || 0,
})
