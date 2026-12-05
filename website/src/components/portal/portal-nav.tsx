'use client'

import {
  CarFront,
  ClipboardCheck,
  Ellipsis,
  Images,
  PackagePlus,
  Phone,
  Receipt,
  ReceiptIndianRupee,
  Star,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Sheet } from '@/components/portal/sheet'
import { telHref } from '@/lib/domain/format'
import { cn } from '@/lib/utils'

interface Tab {
  href: string
  label: string
  short?: string
  icon: LucideIcon
  badge?: number | boolean
}

export interface PortalNavProps {
  token: string
  estimatePending: number
  invoiceDue: boolean
  openQuotes: number
  paid: boolean
  advisorPhone: string
}

/**
 * Portal navigation. Phones get a thumb-reach bottom tab bar with the four main sections and a
 * "More" sheet; wider screens get a single row of tabs under the header.
 */
export function PortalNav(props: PortalNavProps) {
  const { token, estimatePending, invoiceDue, openQuotes, paid, advisorPhone } = props
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const base = `/j/${token}`

  const main: Tab[] = [
    { href: '', label: 'Status', icon: CarFront },
    { href: '/estimate', label: 'Estimate', icon: ClipboardCheck, badge: estimatePending },
    { href: '/invoice', label: 'Invoice', icon: ReceiptIndianRupee, badge: invoiceDue },
    { href: '/photos', label: 'Photos', icon: Images },
  ]
  const more: Tab[] = [
    { href: '/services', label: 'Add-on services', short: 'Services', icon: PackagePlus },
    {
      href: '/request',
      label: 'Request a repair',
      short: 'Request',
      icon: Wrench,
      badge: openQuotes,
    },
    { href: '/rate', label: 'Rate your visit', short: 'Rate', icon: Star },
    ...(paid
      ? [{ href: '/receipt', label: 'Payment receipt', short: 'Receipt', icon: Receipt }]
      : []),
  ]
  const isActive = (href: string) => pathname === `${base}${href}`
  const moreActive = more.some((t) => isActive(t.href))

  return (
    <>
      {/* md and up: one row of tabs. */}
      <nav aria-label="Portal" className="bg-background hidden border-b md:block print:hidden">
        <ul className="mx-auto flex max-w-2xl gap-1 px-2">
          {[...main.slice(0, 1), main[3], main[1], main[2], ...more].map((tab) => (
            <li key={tab.href}>
              <Link
                href={`${base}${tab.href}`}
                aria-current={isActive(tab.href) ? 'page' : undefined}
                className={cn(
                  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 relative flex h-12 items-center gap-1.5 border-b-2 border-transparent px-3 text-sm outline-none focus-visible:ring-[3px]',
                  isActive(tab.href) && 'border-primary text-foreground font-medium',
                )}
              >
                {tab.short ?? tab.label}
                <Badge value={tab.badge} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Phones: bottom tab bar. */}
      <nav
        aria-label="Portal"
        className="bg-background/95 supports-[backdrop-filter]:bg-background/85 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-2xl grid-cols-5">
          {main.map((tab) => (
            <li key={tab.href}>
              <BottomLink href={`${base}${tab.href}`} tab={tab} active={isActive(tab.href)} />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              className={cn(
                'text-muted-foreground focus-visible:ring-ring/50 relative flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-inset',
                moreActive && 'text-primary',
              )}
            >
              <span className="relative">
                <Ellipsis className="size-6" aria-hidden />
                <Dot show={openQuotes > 0} />
              </span>
              More
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen} title="More">
        <ul className="divide-y">
          {more.map((tab) => (
            <li key={tab.href}>
              <Link
                href={`${base}${tab.href}`}
                onClick={() => setMoreOpen(false)}
                aria-current={isActive(tab.href) ? 'page' : undefined}
                className="hover:bg-accent focus-visible:ring-ring/50 flex min-h-14 items-center gap-3 rounded-md px-2 outline-none focus-visible:ring-[3px]"
              >
                <tab.icon className="text-muted-foreground size-5" aria-hidden />
                <span className="flex-1 font-medium">{tab.label}</span>
                <Badge value={tab.badge} />
              </Link>
            </li>
          ))}
          <li>
            <a
              href={telHref(advisorPhone)}
              className="hover:bg-accent focus-visible:ring-ring/50 flex min-h-14 items-center gap-3 rounded-md px-2 outline-none focus-visible:ring-[3px]"
            >
              <Phone className="text-muted-foreground size-5" aria-hidden />
              <span className="flex-1 font-medium">Call advisor</span>
            </a>
          </li>
        </ul>
      </Sheet>
    </>
  )
}

function BottomLink({ href, tab, active }: { href: string; tab: Tab; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'text-muted-foreground focus-visible:ring-ring/50 flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-inset',
        active && 'text-primary',
      )}
    >
      <span className="relative">
        <tab.icon className="size-6" aria-hidden strokeWidth={active ? 2.25 : 1.75} />
        {typeof tab.badge === 'number' && tab.badge > 0 ? (
          <span className="bg-primary text-primary-foreground absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] leading-none tabular-nums">
            {tab.badge}
            <span className="sr-only"> waiting</span>
          </span>
        ) : (
          <Dot show={tab.badge === true} />
        )}
      </span>
      {tab.label}
    </Link>
  )
}

function Dot({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span className="bg-primary ring-background absolute -top-0.5 -right-1 size-2.5 rounded-full ring-2">
      <span className="sr-only">Needs attention</span>
    </span>
  )
}

function Badge({ value }: { value?: number | boolean }) {
  if (!value) return null
  if (value === true) return <Dot show />
  return (
    <span className="bg-primary text-primary-foreground grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] tabular-nums">
      {value}
      <span className="sr-only"> waiting</span>
    </span>
  )
}
