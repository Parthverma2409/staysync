'use client'

// TODO: Implement maintenance feed with Realtime
export function MaintenanceFeed() {
  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Maintenance</h2>
      <div className="h-48 flex items-center justify-center text-on-surface-variant font-body text-sm">
        Maintenance feed — connect to service_requests (category=maintenance)
      </div>
    </div>
  )
}
