import { formatInr, formatRegNumber } from '@/lib/domain'
import { Banknote, CreditCard, LoaderCircle, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ShareLinkCard } from '@/components/shared/share-link-card'
import { useCan } from '@/hooks/use-can'
import { formatDateTime } from '@/lib/format'
import { timeAgo } from '@/lib/format'
import { useMarkPaidCash, useSendPaymentLink } from '../hooks'
import type { Invoice, PaymentMethod } from '../types'
import { balanceDue, PAYMENT_METHOD_LABELS } from '../utils'
import { InvoiceStatusBadge } from './invoice-status'

const methodIcon = { upi: Smartphone, card: CreditCard, cash: Banknote } satisfies Record<
  PaymentMethod,
  unknown
>

/** Razorpay status, payment link and offline (cash) settlement. */
export function PaymentPanel({ invoice }: { invoice: Invoice }) {
  const balance = balanceDue(invoice)
  const sendLink = useSendPaymentLink(invoice.id)
  // Recording cash is the owner's call; staff send the payment link instead.
  const canMarkPaid = useCan()('invoices.markPaid')

  return (
    <div className="space-y-4">
      <section aria-labelledby="payment-h" className="bg-card rounded-lg border p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="payment-h" className="text-sm font-semibold">
            Payment
          </h2>
          <InvoiceStatusBadge status={invoice.status} />
        </div>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Paid</dt>
            <dd className="tabular">{formatInr(invoice.paidPaise)}</dd>
          </div>
          <div className="flex justify-between gap-4 font-medium">
            <dt>Balance due</dt>
            <dd className="tabular">{formatInr(balance)}</dd>
          </div>
        </dl>

        {invoice.payments.length > 0 ? (
          <ul className="mt-4 space-y-3 border-t pt-4">
            {invoice.payments.map((p) => {
              const Icon = methodIcon[p.method]
              return (
                <li key={p.id} className="flex gap-3 text-sm">
                  <span className="bg-muted grid size-8 shrink-0 place-items-center rounded-lg">
                    <Icon className="text-muted-foreground size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex justify-between gap-2">
                      <span className="font-medium">
                        {PAYMENT_METHOD_LABELS[p.method]}
                        {p.method !== 'cash' && (
                          <span className="text-muted-foreground font-normal"> · Razorpay</span>
                        )}
                      </span>
                      <span className="tabular">{formatInr(p.amountPaise)}</span>
                    </p>
                    {p.reference && (
                      <p className="text-muted-foreground truncate text-xs">{p.reference}</p>
                    )}
                    {p.razorpayPaymentId && (
                      <p className="text-muted-foreground truncate font-mono text-xs">
                        {p.razorpayPaymentId}
                      </p>
                    )}
                    <p className="text-muted-foreground text-xs">
                      <time dateTime={p.paidAt}>{formatDateTime(p.paidAt)}</time>
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground mt-4 border-t pt-4 text-sm">
            No payment yet. Razorpay updates this automatically when the customer pays by UPI or
            card.
          </p>
        )}

        {balance > 0 && canMarkPaid && <MarkPaidCashDialog invoice={invoice} balance={balance} />}
      </section>

      {balance > 0 && (
        <ShareLinkCard
          title="Payment link"
          description={
            invoice.linkSentAt
              ? `Last sent ${timeAgo(invoice.linkSentAt)}. The customer pays by UPI or card on this page.`
              : 'The customer pays by UPI or card on this page.'
          }
          token={invoice.portalToken}
          phone={invoice.customerPhone}
          message={`Hi ${invoice.customerName}, your invoice ${invoice.number} for ${formatRegNumber(invoice.regNumber)} is ready. Amount due ${formatInr(balance)}. Pay securely here:`}
          onShare={() => sendLink.mutate()}
        >
          <Button
            className="mt-2 w-full"
            disabled={sendLink.isPending}
            onClick={() =>
              sendLink.mutate(undefined, {
                onSuccess: () => toast.success('Payment link sent on WhatsApp'),
                onError: () => toast.error('Could not send the link. Please try again.'),
              })
            }
          >
            {sendLink.isPending && <LoaderCircle className="animate-spin" />} Send payment link
          </Button>
        </ShareLinkCard>
      )}
    </div>
  )
}

function MarkPaidCashDialog({ invoice, balance }: { invoice: Invoice; balance: number }) {
  const [open, setOpen] = useState(false)
  const markPaid = useMarkPaidCash(invoice.id)
  const confirm = () =>
    markPaid.mutate(undefined, {
      onSuccess: () => {
        toast.success(`${invoice.number} marked as paid`)
        setOpen(false)
      },
      onError: () => toast.error('Could not record the payment. Please try again.'),
    })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mt-4 w-full">
          <Banknote /> Mark as paid (cash)
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record cash payment?</DialogTitle>
          <DialogDescription>
            {formatInr(balance)} received in cash from {invoice.customerName}. The invoice will be
            marked as paid.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={confirm} disabled={markPaid.isPending}>
            {markPaid.isPending && <LoaderCircle className="animate-spin" />} Mark as paid
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
