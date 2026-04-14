'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    router.push('/overview')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-label text-xs text-on-surface-variant mb-1.5 tracking-wider uppercase">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-surface-container border border-outline-variant
                     font-body text-sm text-on-surface placeholder:text-on-surface-variant/50
                     focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent
                     transition-all duration-200"
          placeholder="manager@hotel.com"
          required
        />
      </div>

      <div>
        <label className="block font-label text-xs text-on-surface-variant mb-1.5 tracking-wider uppercase">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-surface-container border border-outline-variant
                     font-body text-sm text-on-surface placeholder:text-on-surface-variant/50
                     focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent
                     transition-all duration-200"
          placeholder="••••••••"
          required
        />
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-error-container border border-error/20">
          <p className="font-body text-sm text-error">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-primary text-on-primary rounded-xl font-headline font-bold
                   text-lg tracking-wide transition-all duration-200 hover:bg-primary-container
                   disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  )
}
