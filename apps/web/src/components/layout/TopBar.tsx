'use client'

import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@staysync/shared'

interface TopBarProps {
  user: User
}

export function TopBar({ user }: TopBarProps) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const name = user.user_metadata?.full_name ?? user.email ?? 'Staff'
  const initials = getInitials(name)

  return (
    <header className="h-16 bg-surface-container-low border-b border-outline-variant flex items-center justify-between px-6 shrink-0">
      {/* Realtime status */}
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="font-label text-xs text-on-surface-variant tracking-wider uppercase">
          Live
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-xl hover:bg-surface-container transition-colors">
          <span className="material-symbols-outlined text-[22px] text-on-surface-variant">
            notifications
          </span>
        </button>

        {/* Avatar / sign out */}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-surface-container transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
            <span className="font-headline font-bold text-xs text-on-primary">{initials}</span>
          </div>
          <span className="font-body text-sm text-on-surface hidden md:block">{name}</span>
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
            logout
          </span>
        </button>
      </div>
    </header>
  )
}
