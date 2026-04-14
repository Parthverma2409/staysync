'use client'

const FILTER_TABS = ['All', 'Checked In', 'Confirmed', 'Checked Out', 'Cancelled']

export function BookingFilters() {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {FILTER_TABS.map((tab) => (
        <button
          key={tab}
          className="px-4 py-2 rounded-xl font-body text-sm font-medium
                     bg-surface-container text-on-surface-variant
                     hover:bg-primary-container hover:text-on-primary
                     transition-all duration-200 first:bg-primary first:text-on-primary"
        >
          {tab}
        </button>
      ))}
      <div className="ml-auto">
        <input
          type="search"
          placeholder="Search by guest, room, or reference..."
          className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant
                     font-body text-sm text-on-surface placeholder:text-on-surface-variant/50
                     focus:outline-none focus:ring-2 focus:ring-secondary w-72"
        />
      </div>
    </div>
  )
}
