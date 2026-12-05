import { Check, X } from 'lucide-react'
import { PhoneFrame } from './phone-frame'

const RUST = '#b4421a'

const items = [
  { name: 'Front brake pads', price: '₹3,136', state: 'approved' },
  { name: 'Engine oil with filter', price: '₹3,374.80', state: 'approved' },
  { name: 'Brake pad replacement', price: '₹767', state: 'approved' },
  { name: 'Wiper blades', price: '₹1,472', state: 'declined' },
] as const

function Header({ title }: { title: string }) {
  return (
    <div className="px-3 pt-6 pb-2.5 text-white" style={{ background: RUST }}>
      <p className="text-[11px] font-semibold">Speedline Motors</p>
      <p className="text-[8px] opacity-80">{title}</p>
    </div>
  )
}

export function EstimatePhone({ className }: { className?: string }) {
  return (
    <PhoneFrame
      className={className}
      label="Estimate screen: each item has its own Approve and Decline buttons, with the approved total"
    >
      <Header title="Estimate EST-2412" />
      <div className="flex-1 space-y-1.5 px-3 pt-3">
        <p className="text-[15px] font-semibold">Estimate</p>
        {items.map((it) => (
          <div key={it.name} className="rounded-lg border border-zinc-200 p-2">
            <div className="flex justify-between text-[9px]">
              <span
                className={it.state === 'declined' ? 'text-zinc-400 line-through' : 'font-medium'}
              >
                {it.name}
              </span>
              <span className="font-semibold tabular-nums">{it.price}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1 text-[8px] font-medium">
              <span
                className={`flex items-center justify-center gap-0.5 rounded py-1 ${it.state === 'declined' ? 'bg-zinc-900 text-white' : 'border border-zinc-200'}`}
              >
                <X className="size-2" /> Decline
              </span>
              <span
                className={`flex items-center justify-center gap-0.5 rounded py-1 ${it.state === 'approved' ? 'bg-emerald-700 text-white' : 'border border-zinc-200'}`}
              >
                <Check className="size-2" /> Approve
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-zinc-200 p-2.5">
        <span
          className="block rounded-md py-2 text-center text-[10px] font-semibold text-white"
          style={{ background: RUST }}
        >
          Submit decisions · ₹7,277.80
        </span>
      </div>
    </PhoneFrame>
  )
}

export function InvoicePhone({ className }: { className?: string }) {
  return (
    <PhoneFrame
      className={className}
      label="Invoice screen: amount due in large type and a Pay button for UPI or card"
    >
      <Header title="Invoice INV-2412" />
      <div className="flex-1 space-y-3 px-3 pt-3">
        <div>
          <p className="text-[9px] text-zinc-500">Amount due</p>
          <p className="text-[26px] leading-none font-semibold tabular-nums">₹7,277.80</p>
          <p className="mt-1 text-[8px] text-zinc-500">incl. GST · 5 Dec</p>
        </div>
        <div className="space-y-1 rounded-lg border border-zinc-200 p-2 text-[9px] tabular-nums">
          <div className="flex justify-between text-zinc-500">
            <span>Subtotal</span>
            <span>₹5,960.00</span>
          </div>
          <div className="flex justify-between text-zinc-500">
            <span>CGST</span>
            <span>₹658.90</span>
          </div>
          <div className="flex justify-between text-zinc-500">
            <span>SGST</span>
            <span>₹658.90</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-1 font-semibold">
            <span>Total</span>
            <span>₹7,277.80</span>
          </div>
        </div>
        <div className="rounded-lg bg-zinc-50 p-2 text-[8px] text-zinc-600">
          After payment: receipt as PDF, then rate your visit.
        </div>
      </div>
      <div className="border-t border-zinc-200 p-2.5">
        <span
          className="block rounded-md py-2 text-center text-[10px] font-semibold text-white"
          style={{ background: RUST }}
        >
          Pay ₹7,277.80
        </span>
        <p className="mt-1 text-center text-[7px] text-zinc-500">
          UPI · Cards · Net banking by Razorpay
        </p>
      </div>
    </PhoneFrame>
  )
}
