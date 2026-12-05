'use client'

import { CreditCard, FlaskConical, LoaderCircle, LockKeyhole, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { completeMockPayment, createPaymentOrder, verifyPayment } from '@/app/j/[token]/actions'
import { StickyAction } from '@/components/portal/sticky-action'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { useOnline } from '@/hooks/use-online'
import { formatINR } from '@/lib/domain/money'
import { loadRazorpay } from '@/lib/razorpay'
import { cn } from '@/lib/utils'
import type { PaymentOrder } from '@/types/portal'

type Method = 'upi' | 'card'

/**
 * M8: "Pay with Razorpay". Live mode loads checkout.js only when the customer taps Pay, opens
 * Razorpay Checkout for a server-created order and lets the backend verify the signature.
 * Mock mode (USE_MOCKS=true) opens a clearly labelled test-mode checkout instead.
 */
export function PayPanel({
  token,
  amount,
  mode,
  garageName,
  brandColor,
  description,
}: {
  token: string
  amount: number
  mode: 'mock' | 'live'
  garageName: string
  brandColor: string
  description: string
}) {
  const online = useOnline()
  const [order, setOrder] = useState<PaymentOrder | null>(null)
  const [opening, setOpening] = useState(false)

  const verify = useActionMutation(
    (input: Parameters<typeof verifyPayment>[1]) => verifyPayment(token, input),
    {
      onSuccess: () => toast.success('Payment successful'),
      onError: (e) => toast.error(e.message),
    },
  )

  async function pay() {
    if (!navigator.onLine) return toast.error("You're offline. Payment needs a connection.")
    setOpening(true)
    try {
      const result = await createPaymentOrder(token)
      if (!result.ok) return toast.error(result.error)
      if (result.data.mode === 'mock') return setOrder(result.data)

      const ready = await loadRazorpay()
      if (!ready || !window.Razorpay || !result.data.keyId) {
        return toast.error(
          'Could not load the payment window. Check your connection and try again.',
        )
      }
      const checkout = new window.Razorpay({
        key: result.data.keyId,
        amount: result.data.amount,
        currency: result.data.currency,
        order_id: result.data.orderId,
        name: garageName,
        description,
        theme: { color: brandColor },
        handler: (response) => verify.mutate(response),
        modal: { ondismiss: () => toast.info('Payment cancelled. You have not been charged.') },
      })
      checkout.on('payment.failed', () =>
        toast.error('Payment failed. Any amount debited will be refunded by your bank.'),
      )
      checkout.open()
    } finally {
      setOpening(false)
    }
  }

  const busy = opening || verify.isPending

  return (
    <>
      <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
        <LockKeyhole className="size-3.5" aria-hidden />
        {mode === 'mock'
          ? 'Demo: Razorpay runs in test mode, no real money moves'
          : 'Secure payment by Razorpay · UPI, cards, net banking'}
      </p>
      <StickyAction hint={!online ? "You're offline. Payment needs a connection." : undefined}>
        <Button size="xl" className="w-full" onClick={pay} disabled={busy || !online}>
          {busy && <LoaderCircle className="animate-spin" aria-hidden />}
          {verify.isPending ? (
            'Confirming payment...'
          ) : (
            <>
              Pay <span className="tabular-nums">{formatINR(amount)}</span>
            </>
          )}
        </Button>
      </StickyAction>
      {order && (
        <TestCheckout
          token={token}
          order={order}
          garageName={garageName}
          onClose={() => setOrder(null)}
        />
      )}
    </>
  )
}

/** Stand-in for Razorpay Checkout in mock mode. Nothing is charged. */
function TestCheckout({
  token,
  order,
  garageName,
  onClose,
}: {
  token: string
  order: PaymentOrder
  garageName: string
  onClose: () => void
}) {
  const [method, setMethod] = useState<Method>('upi')
  const pay = useActionMutation((m: Method) => completeMockPayment(token, m), {
    onSuccess: (payment) => {
      toast.success('Payment successful', { description: `Payment ID ${payment.id}` })
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })

  return (
    <Dialog open onOpenChange={(o) => !o && !pay.isPending && onClose()}>
      <DialogContent className="gap-5">
        <DialogHeader className="text-left">
          <p className="bg-warning/20 text-foreground inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold">
            <FlaskConical className="text-warning size-3.5" aria-hidden /> Test mode: no real money
            moves
          </p>
          <DialogTitle>Razorpay checkout (simulated)</DialogTitle>
          <DialogDescription>
            Paying {garageName}{' '}
            <span className="text-foreground font-semibold tabular-nums">
              {formatINR(order.amount)}
            </span>
            <span className="block font-mono text-xs">{order.orderId}</span>
          </DialogDescription>
        </DialogHeader>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Pay with</legend>
          <div role="radiogroup" className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'upi', label: 'UPI', icon: Smartphone, hint: 'success@razorpay' },
                { id: 'card', label: 'Card', icon: CreditCard, hint: '4111 1111 1111 1111' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={method === m.id}
                onClick={() => setMethod(m.id)}
                className={cn(
                  'focus-visible:ring-ring/50 flex min-h-16 flex-col items-start gap-1 rounded-lg border p-3 text-left outline-none focus-visible:ring-[3px]',
                  method === m.id ? 'border-primary ring-primary ring-1' : 'hover:bg-accent',
                )}
              >
                <span className="flex items-center gap-2 font-medium">
                  <m.icon className="size-4" aria-hidden /> {m.label}
                </span>
                <span className="text-muted-foreground font-mono text-[11px]">{m.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <DialogFooter className="gap-2 sm:flex-row">
          <Button
            variant="outline"
            size="xl"
            disabled={pay.isPending}
            onClick={() => {
              toast.error('Payment failed (simulated)', {
                description: 'You have not been charged. Try again or use another method.',
              })
              onClose()
            }}
          >
            Simulate failure
          </Button>
          <Button size="xl" disabled={pay.isPending} onClick={() => pay.mutate(method)}>
            {pay.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {pay.isPending ? 'Processing...' : 'Simulate success'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
