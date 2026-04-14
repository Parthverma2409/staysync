'use client'

// TODO: Subscribe to sos_alerts via Supabase Realtime
// Renders only when there is an active SOS alert (tier >= 2)
export function SOSActiveAlert() {
  // Placeholder — will be driven by Realtime subscription
  const activeAlert = null

  if (!activeAlert) return null

  return (
    <div className="bg-error text-on-error px-6 py-4 rounded-2xl flex items-center gap-4 animate-sos-pulse">
      <span className="material-symbols-outlined text-[32px]">emergency</span>
      <div>
        <p className="font-headline font-bold text-xl">SOS Alert Active</p>
        <p className="font-body text-sm opacity-80">Connecting to emergency response...</p>
      </div>
    </div>
  )
}
