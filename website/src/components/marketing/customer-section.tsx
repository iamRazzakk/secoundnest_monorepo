import { Check } from 'lucide-react'
import { EstimatePhone, InvoicePhone } from './customer-phones'

const points = [
  'Opens from WhatsApp. No app, no login, no password.',
  'Check-in and inspection photos of their own car.',
  'Approve or decline each estimate item, with the total updating.',
  'Live five-step tracker and a Call advisor button.',
  'Pay by UPI or card, download the PDF receipt.',
  'Add a car wash, or ask for a quote on a new problem.',
]

/** The customer experience, on a full-width field in the brand colour. */
export function CustomerPhonesSection() {
  return (
    <section
      id="customers"
      className="bg-primary text-primary-foreground scroll-mt-16 overflow-hidden"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
            Your customer gets a link, not an app
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed opacity-90">
            A page in your garage’s colours for their car, readable in one hand at the bus stop. The
            amount due is the biggest thing on the screen, and the button to pay sits under their
            thumb.
          </p>
          <ul className="mt-8 space-y-3 text-[16px]">
            {points.map((p) => (
              <li key={p} className="flex gap-3">
                <Check className="mt-0.5 size-5 shrink-0" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-center gap-4 sm:gap-6">
          <EstimatePhone className="h-[440px] w-[214px] shrink-0" />
          <InvoicePhone className="hidden h-[440px] w-[214px] shrink-0 sm:flex sm:translate-y-10" />
        </div>
      </div>
    </section>
  )
}
