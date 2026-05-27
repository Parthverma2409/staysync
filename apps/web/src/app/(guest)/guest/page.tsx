'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Metadata } from 'next'

export default function GuestLandingPage() {
  const router = useRouter()
  const [ref, setRef] = useState('')
  const [error, setError] = useState('')

  function handleLookup(e: React.FormEvent) {
    e.preventDefault()
    const clean = ref.trim().toUpperCase()
    if (!clean) {
      setError('Please enter your booking reference')
      return
    }
    setError('')
    router.push(`/guest/${clean}`)
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-primary mx-auto flex items-center justify-center">
          <span className="material-symbols-outlined text-on-primary text-[32px]">hotel</span>
        </div>
        <h1 className="font-headline font-extrabold italic text-4xl text-primary tracking-tight">
          Welcome to GrandHotel
        </h1>
        <p className="font-body text-on-surface-variant">
          Look up your booking to access your digital key, request services, and manage your stay.
        </p>
      </div>

      {/* Lookup form */}
      <div className="card p-6">
        <h2 className="font-headline font-bold text-xl text-on-surface mb-5">Find Your Booking</h2>
        <form onSubmit={handleLookup} className="space-y-4">
          <div>
            <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
              Booking Reference
            </label>
            <input
              type="text"
              value={ref}
              onChange={e => setRef(e.target.value)}
              placeholder="e.g. GH-2405-0001"
              className="w-full px-4 py-3 rounded-xl bg-surface-container border border-outline-variant
                         font-label text-sm text-on-surface tracking-wider uppercase
                         placeholder:text-on-surface-variant/40 placeholder:normal-case placeholder:tracking-normal
                         focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          {error && (
            <p className="font-body text-xs text-error">{error}</p>
          )}
          <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[18px]">search</span>
            Find My Booking
          </button>
        </form>
      </div>

      {/* Quick info */}
      <div className="grid grid-cols-3 gap-4 text-center">
        {[
          { icon: 'key', label: 'Digital Key', desc: 'Access your room via the app' },
          { icon: 'room_service', label: 'Room Service', desc: 'Order food and request supplies' },
          { icon: 'support_agent', label: 'Concierge', desc: 'Get help 24/7 from our team' },
        ].map(f => (
          <div key={f.label} className="card p-4 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-container mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[20px]">{f.icon}</span>
            </div>
            <p className="font-headline font-bold text-sm text-on-surface">{f.label}</p>
            <p className="font-body text-[11px] text-on-surface-variant">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
