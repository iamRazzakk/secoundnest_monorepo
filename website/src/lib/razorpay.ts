/** Razorpay Checkout (M8). The script is fetched only when the customer taps Pay. */

export interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  order_id: string
  name: string
  description?: string
  theme?: { color?: string }
  prefill?: { name?: string; contact?: string }
  handler: (response: RazorpayResponse) => void
  modal?: { ondismiss?: () => void }
}

interface RazorpayInstance {
  open: () => void
  on: (event: 'payment.failed', cb: (response: unknown) => void) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
  }
}

const SRC = 'https://checkout.razorpay.com/v1/checkout.js'
let loading: Promise<boolean> | null = null

export function loadRazorpay(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  loading ??= new Promise<boolean>((resolve) => {
    const script = document.createElement('script')
    script.src = SRC
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => {
      loading = null
      script.remove()
      resolve(false)
    }
    document.body.appendChild(script)
  })
  return loading
}
