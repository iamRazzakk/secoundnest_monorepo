'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '', label: 'Status' },
  { href: '/photos', label: 'Photos' },
  { href: '/estimate', label: 'Estimate' },
  { href: '/invoice', label: 'Invoice' },
  { href: '/services', label: 'Services' },
  { href: '/request', label: 'Request' },
] as const

export function PortalNav({ token }: { token: string }) {
  const pathname = usePathname()
  const base = `/j/${token}`

  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto border-b px-4">
      {tabs.map((tab) => {
        const href = `${base}${tab.href}`
        const active = pathname === href
        return (
          <Link
            key={tab.label}
            href={href}
            className={cn(
              'text-muted-foreground shrink-0 border-b-2 border-transparent px-3 py-2 text-sm',
              active && 'border-primary text-foreground font-medium',
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
