'use client'

// TODO: Implement kanban board for housekeeping tasks
export function HousekeepingKanban() {
  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Housekeeping Queue</h2>
      <div className="h-48 flex items-center justify-center text-on-surface-variant font-body text-sm">
        Kanban — connect to Supabase housekeeping_tasks
      </div>
    </div>
  )
}
