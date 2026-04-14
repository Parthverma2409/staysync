'use client'

// TODO: Wire up to Supabase bookings query (check_in_date = today)
export function ArrivalsTable() {
  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">
        Today&apos;s Arrivals
      </h2>
      {/* TODO: Implement arrivals data table */}
      <div className="h-48 flex items-center justify-center text-on-surface-variant font-body text-sm">
        No arrivals data yet
      </div>
    </div>
  )
}
