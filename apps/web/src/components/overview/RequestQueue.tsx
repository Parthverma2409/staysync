'use client'

// TODO: Wire up to Supabase Realtime + useQuery
export function RequestQueue() {
  return (
    <div className="card p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">Live Requests</h2>
        <span className="badge bg-error text-on-error">14</span>
      </div>
      <div className="space-y-2">
        {/* Placeholder — will be populated by Realtime subscription */}
        <p className="font-body text-sm text-on-surface-variant text-center py-8">
          Connecting to live feed...
        </p>
      </div>
    </div>
  )
}
