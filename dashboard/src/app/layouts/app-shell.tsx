import { Camera, Search, type LucideIcon } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BrandMark } from '@/components/shared/brand-mark'
import { CommandMenu } from '@/components/shared/command-menu'
import { RouteFallback } from '@/components/shared/route-fallback'
import { SyncIndicator } from '@/components/shared/sync-indicator'
import { UserMenu } from '@/components/shared/user-menu'
import { paths } from '@/config/routes'
import { useCan } from '@/hooks/use-can'
import type { Action } from '@/lib/domain'
import { cn } from '@/lib/utils'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Shown in the phone bottom bar (max 4). */
  mobile?: boolean
  /** Hidden from roles without this permission. */
  requires?: Action
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

interface AppShellProps {
  nav: NavGroup[]
  /** Primary action, pinned top of the sidebar and centre of the phone tab bar. */
  showCheckIn?: boolean
}

/**
 * Calm, low-chrome shell. Desktop: quiet sidebar + command menu.
 * Phone: bottom tab bar with the main action (Check-in) in the thumb zone.
 */
export function AppShell({ nav, showCheckIn = false }: AppShellProps) {
  const [commandOpen, setCommandOpen] = useState(false)
  const allowed = useCan()
  // Hide what this role cannot use, everywhere: sidebar, tab bar and command menu.
  const visibleNav = nav
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.requires || allowed(i.requires)) }))
    .filter((g) => g.items.length > 0)
  const items = visibleNav.flatMap((g) => g.items)
  const mobileItems = items.filter((i) => i.mobile).slice(0, 4)
  const { pathname } = useLocation()
  // Phone tab bar only on top-level screens. Detail and form pages get the full height and
  // their own bottom action bar, like a pushed screen in a native app.
  const showTabBar = mobileItems.length > 0 && items.some((i) => i.to === pathname)

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="bg-sidebar sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r md:flex">
        <div className="flex h-14 items-center px-4">
          <BrandMark />
        </div>

        <div className="space-y-2 px-3">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="bg-background text-muted-foreground hover:text-foreground flex h-9 w-full items-center gap-2 rounded-lg border px-2.5 text-sm shadow-xs transition-colors"
          >
            <Search className="size-4" />
            <span className="flex-1 text-left">Search</span>
            <kbd className="bg-muted rounded border px-1.5 font-mono text-[0.625rem]">Ctrl K</kbd>
          </button>
          {showCheckIn && (
            <Link
              to={paths.checkIn}
              className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-9 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium shadow-xs transition-colors"
            >
              <Camera className="size-4" /> New check-in
            </Link>
          )}
        </div>

        <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3">
          {visibleNav.map((group, i) => (
            <div key={group.label ?? i}>
              {group.label && (
                <p className="text-muted-foreground mb-1 px-2.5 text-xs font-medium">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'text-muted-foreground hover:bg-accent hover:text-foreground flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors',
                        isActive && 'bg-accent text-foreground font-medium',
                      )
                    }
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t p-2">
          <UserMenu />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phone header */}
        <header className="bg-background/85 sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur-md md:hidden">
          <BrandMark />
          <div className="ml-auto flex items-center gap-1">
            <SyncIndicator />
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="text-muted-foreground hover:bg-accent grid size-9 place-items-center rounded-lg"
              aria-label="Search"
            >
              <Search className="size-5" />
            </button>
            <div className="w-10">
              <UserMenu compact />
            </div>
          </div>
        </header>

        {/* Desktop status strip: only appears when there is something to say */}
        <div className="hidden justify-end px-8 pt-4 md:flex">
          <SyncIndicator />
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 md:px-8 md:pt-2 md:pb-10">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Phone tab bar */}
      {showTabBar && (
        <nav className="bg-background/90 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
          <div className="grid h-16 grid-cols-5 items-center">
            {mobileItems.slice(0, 2).map((item) => (
              <TabLink key={item.to} item={item} />
            ))}
            {showCheckIn ? (
              <Link
                to={paths.checkIn}
                aria-label="New check-in"
                className="bg-primary text-primary-foreground shadow-primary/30 mx-auto grid size-13 -translate-y-3 place-items-center rounded-lg shadow-lg transition-transform active:scale-95"
              >
                <Camera className="size-6" />
              </Link>
            ) : (
              <span />
            )}
            {mobileItems.slice(2, 4).map((item) => (
              <TabLink key={item.to} item={item} />
            ))}
          </div>
        </nav>
      )}

      <CommandMenu
        items={
          showCheckIn
            ? [{ to: paths.checkIn, label: 'New check-in', icon: Camera }, ...items]
            : items
        }
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
    </div>
  )
}

function TabLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        cn(
          'text-muted-foreground flex h-full flex-col items-center justify-center gap-1 text-[0.6875rem]',
          isActive && 'text-foreground font-medium',
        )
      }
    >
      <item.icon className="size-5" />
      {item.label}
    </NavLink>
  )
}
