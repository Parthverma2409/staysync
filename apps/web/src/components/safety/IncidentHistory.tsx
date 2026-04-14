'use client'

// TODO: Connect to sos_alerts table with status filter
export function IncidentHistory() {
  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Incident History</h2>
      <div className="h-48 flex items-center justify-center text-on-surface-variant font-body text-sm">
        No incidents recorded yet
      </div>
    </div>
  )
}
