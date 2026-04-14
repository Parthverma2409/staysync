'use client'

// TODO: Connect to radio_communications table via Realtime
export function RadioCommsLog() {
  return (
    <div className="card bg-primary p-5 h-full">
      <h2 className="font-headline font-bold text-xl text-on-primary mb-4">Radio Comms</h2>
      <div className="h-64 flex items-center justify-center">
        <p className="font-body text-sm text-gold-muted text-center">
          Radio log — connect to Supabase Realtime
        </p>
      </div>
    </div>
  )
}
