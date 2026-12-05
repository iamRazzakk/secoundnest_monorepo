import {
  Camera,
  CarFront,
  ClipboardCheck,
  CloudOff,
  IndianRupee,
  LayoutGrid,
  MessageCircle,
  PackagePlus,
  Palette,
  Phone,
  ReceiptIndianRupee,
  ShieldCheck,
  Star,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CustomerPhonesSection } from '@/components/marketing/customer-section'
import { DemoForm } from '@/components/marketing/demo-form'
import { HeroVisual } from '@/components/marketing/hero-visual'
import { WhatsAppBubble } from '@/components/marketing/whatsapp-bubble'
import { Wordmark } from '@/components/marketing/wordmark'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: { absolute: 'SecondNest: garage management with WhatsApp updates and UPI payments' },
  description:
    'Job board, photo check-in, GST estimates customers approve item by item, live tracking on a link and Razorpay UPI payments. Built for Indian garages.',
  robots: { index: true, follow: true },
  openGraph: {
    title: 'SecondNest: garage management for Indian workshops',
    description:
      'Check-in with photos, estimate approval on WhatsApp, live tracking and UPI payments, under your garage’s name.',
    type: 'website',
    locale: 'en_IN',
  },
}

const nav = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#customers', label: 'Customer view' },
  { href: '#faq', label: 'FAQ' },
]

const steps = [
  {
    icon: Camera,
    title: 'Check-in with five photos',
    body: 'Your staff walk around the car with a phone: front, rear, both sides and the dashboard. The customer gets the photos and a live link on WhatsApp before they leave the counter.',
    message:
      'Hi Vikram, your Honda City KA 51 EF 3310 is checked in at Speedline Motors. Photos and live status:',
    time: '10:12 am',
  },
  {
    icon: ClipboardCheck,
    title: 'Estimate approval on WhatsApp',
    body: 'Parts and labour with GST, each with a photo if you like. The customer approves or declines each item. You start work on exactly what they agreed to, with a record of it.',
    message: 'Your estimate is ready: 4 items. Approve or decline each one here:',
    time: '11:40 am',
  },
  {
    icon: CarFront,
    title: 'Live tracking',
    body: 'Move the job on the board and the customer’s tracker moves with it. Fewer “is my car ready?” calls, and the advisor’s number is one tap away when they do want to talk.',
    message: 'Update: your car is now In Repair. Expected ready today, around 6:30 pm.',
    time: '1:05 pm',
  },
  {
    icon: IndianRupee,
    title: 'Pay by UPI',
    body: 'The final invoice is built from the approved items. The customer pays by UPI or card through Razorpay, downloads a PDF receipt, and the payment shows on your dashboard.',
    message: 'Your car is ready. Invoice ₹7,277.80. Pay by UPI or card here:',
    time: '6:24 pm',
  },
]

const features: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: LayoutGrid,
    title: 'Live job board',
    body: 'Every car in the workshop by stage, from check-in to delivery. Change a stage and the customer is told.',
  },
  {
    icon: Camera,
    title: 'Guided photo check-in',
    body: 'Step-by-step camera flow for the five walk-around angles, plus part photos and videos during the job.',
  },
  {
    icon: ReceiptIndianRupee,
    title: 'Estimates with GST',
    body: 'Parts and labour lines with their GST rate. CGST and SGST are worked out on every estimate and invoice.',
  },
  {
    icon: ClipboardCheck,
    title: 'Item-by-item approval',
    body: 'Customers approve the brake pads and skip the wiper blades. Declined items never reach the invoice.',
  },
  {
    icon: IndianRupee,
    title: 'Razorpay payments',
    body: 'UPI, cards and net banking into your own Razorpay account. PDF receipt for the customer, status for you.',
  },
  {
    icon: Palette,
    title: 'Your garage’s brand',
    body: 'Your name, logo and colour on every page the customer sees, and your advisor’s number on the call button.',
  },
  {
    icon: PackagePlus,
    title: 'Add-on services',
    body: 'Car wash, polishing, wheel alignment, battery check. Customers add them to the visit with Buy Now.',
  },
  {
    icon: Wrench,
    title: 'Repair requests',
    body: 'A customer sends photos of a dent or a worn tyre. Your advisor replies with a quote they can accept.',
  },
  {
    icon: CloudOff,
    title: 'Made for patchy networks',
    body: 'Check-in forms and photos are saved on the phone and sync when the connection is back.',
  },
]

const faqs = [
  {
    q: 'Do my customers need to install an app?',
    a: 'No. They get a WhatsApp message with a link. It opens in the phone’s browser with no login, shows only their own car, and can be added to the home screen if they want.',
  },
  {
    q: 'How do customers pay, and where does the money go?',
    a: 'Through Razorpay: UPI, cards and net banking. Payments go to your garage’s own Razorpay account. SecondNest marks the invoice paid and gives the customer a PDF receipt.',
  },
  {
    q: 'Can customers approve only part of an estimate?',
    a: 'Yes. Every line on the estimate has its own Approve and Decline. The approved total updates as they go, and only approved items move to the final invoice.',
  },
  {
    q: 'How is GST handled?',
    a: 'Each part and labour line carries its own GST rate, set in your catalogue. Estimates and invoices show the subtotal with CGST and SGST split out, along with your GSTIN.',
  },
  {
    q: 'What happens when the workshop internet drops?',
    a: 'Check-in details and photos are kept on the phone and sync automatically when the connection returns. Anything that needs the server, such as payments and WhatsApp messages, waits until you are back online, and the app says so.',
  },
  {
    q: 'Is the customer link safe to send?',
    a: 'Each link carries a long random code tied to one job and vehicle. It shows nothing about your other customers, and pages behind it are never indexed by search engines.',
  },
  {
    q: 'We have more than one branch. Does that work?',
    a: 'Yes. Each garage gets its own login, branding, service catalogue, prices and photo storage.',
  },
]

export default function HomePage() {
  return (
    <div className="bg-background text-foreground">
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <header className="bg-background/90 supports-[backdrop-filter]:bg-background/75 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="SecondNest home" className="rounded-md text-lg">
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="text-muted-foreground hover:text-foreground rounded-md px-3 py-2 text-[15px]"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <Button asChild className="h-10 px-4 text-[15px]">
            <a href="#demo">Book a demo</a>
          </Button>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-20 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-20 lg:pb-28">
          <div>
            <p className="text-muted-foreground text-[15px]">
              Garage management software for Indian workshops
            </p>
            <h1 className="mt-4 text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
              Every car on one board. Every customer in the loop.
            </h1>
            <p className="text-muted-foreground mt-6 max-w-xl text-[17px] leading-relaxed">
              SecondNest checks cars in with photos, sends estimates customers approve item by item,
              shows live progress on a link they open from WhatsApp, and collects payment by UPI.
              All under your garage’s name and colours.
            </p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
              <Button asChild size="xl">
                <a href="#demo">Book a demo</a>
              </Button>
              <Button asChild variant="outline" size="xl">
                <a href="#customers">See the customer view</a>
              </Button>
            </div>
            <ul className="text-muted-foreground mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              <li className="flex items-center gap-2">
                <Phone className="text-foreground size-4" aria-hidden /> Works on any phone
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="text-foreground size-4" aria-hidden /> No app for customers
              </li>
              <li className="flex items-center gap-2">
                <IndianRupee className="text-foreground size-4" aria-hidden /> UPI and cards via
                Razorpay
              </li>
            </ul>
          </div>
          <HeroVisual />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-muted/50 scroll-mt-16 border-y">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                From check-in to UPI payment, on the customer’s phone
              </h2>
              <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
                WhatsApp carries the news. The link carries the work: approving, tracking and paying
                all happen on one page that belongs to that car.
              </p>
            </div>
            <ol className="mt-14 space-y-14 lg:space-y-16">
              {steps.map((s) => (
                <li key={s.title} className="grid items-start gap-6 md:grid-cols-2 md:gap-12">
                  <div className="flex gap-4">
                    <span className="bg-primary text-primary-foreground grid size-11 shrink-0 place-items-center rounded-lg">
                      <s.icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight">{s.title}</h3>
                      <p className="text-muted-foreground mt-2 text-[16px] leading-relaxed">
                        {s.body}
                      </p>
                    </div>
                  </div>
                  <WhatsAppBubble text={s.message} link="secondnest.in/j/7Hq2xKp9…" time={s.time} />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 lg:py-28">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for the way a workshop runs
            </h2>
            <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
              The service advisor runs it from a phone at the counter; the owner sees the whole
              floor from the job board.
            </p>
          </div>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li key={f.title} className="border-t pt-6">
                <f.icon className="text-primary size-6" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="text-muted-foreground mt-2 text-[16px] leading-relaxed">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Customer experience */}
        <CustomerPhonesSection />

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Questions</h2>
              <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
                Something else on your mind?{' '}
                <a href="#demo" className="text-foreground underline underline-offset-4">
                  Ask us on the demo call
                </a>
                .
              </p>
            </div>
            <div className="divide-y border-y">
              {faqs.map((f) => (
                <details key={f.q} className="group">
                  <summary className="focus-visible:ring-ring/50 flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-[17px] font-medium outline-none focus-visible:ring-[3px] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      aria-hidden
                      className="text-muted-foreground text-2xl leading-none transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="text-muted-foreground pb-5 text-[16px] leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="demo" className="bg-muted/50 scroll-mt-16 border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-28">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                See it with your own job cards
              </h2>
              <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
                Tell us about your garage. We’ll call you, set up a demo with your name and price
                list, and walk your service advisor through a check-in.
              </p>
              <ul className="mt-8 space-y-3 text-[16px]">
                <li className="flex gap-3">
                  <MessageCircle className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
                  WhatsApp updates in your garage’s name
                </li>
                <li className="flex gap-3">
                  <Star className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
                  Ratings, with your Google review link for customers who want to share
                </li>
                <li className="flex gap-3">
                  <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
                  Your data stays separate from every other garage
                </li>
              </ul>
            </div>
            <DemoForm />
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Wordmark className="text-lg" />
            <p className="text-muted-foreground mt-2 text-sm">
              Garage management with live tracking, estimates and payments.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="hover:text-foreground">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#demo" className="hover:text-foreground">
                  Book a demo
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  )
}
