'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'

const NAV_ITEMS = [
  { href: '/overview', label: 'Overview', icon: 'dashboard' },
  { href: '/rooms', label: 'Rooms', icon: 'meeting_room' },
  { href: '/bookings', label: 'Bookings', icon: 'calendar_month' },
  { href: '/analytics', label: 'Analytics', icon: 'bar_chart' },
  { href: '/safety', label: 'Safety & SOS', icon: 'shield' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 shrink-0 bg-primary flex flex-col h-full">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-primary-container">
        <h1 className="font-headline font-extrabold italic text-3xl text-on-primary tracking-tight">
          StaySync
        </h1>
        <p className="font-label text-xs text-gold-muted mt-1 tracking-widest uppercase">
          Admin
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium',
                'transition-all duration-200',
                isActive
                  ? 'bg-primary-container text-on-primary border-l-2 border-secondary'
                  : 'text-gold-muted hover:bg-primary-container hover:text-on-primary'
              )}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-4 border-t border-primary-container pt-4">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium text-gold-muted hover:bg-primary-container hover:text-on-primary transition-all duration-200"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          Settings
        </Link>
      </div>
    </aside>
  )
}
