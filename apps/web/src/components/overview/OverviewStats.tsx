'use client'

// TODO: Wire up to Supabase query via useQuery
const PLACEHOLDER_STATS = [
  { label: 'Occupancy', value: '78%', icon: 'bed', trend: '+4%' },
  { label: "Today's Revenue", value: '$12,450', icon: 'payments', trend: '+8%' },
  { label: 'Active Requests', value: '14', icon: 'support_agent', trend: '-2' },
  { label: 'Arrivals Today', value: '8', icon: 'flight_land', trend: null },
]

export function OverviewStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {PLACEHOLDER_STATS.map((stat) => (
        <div key={stat.label} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="material-symbols-outlined text-[22px] text-secondary">
              {stat.icon}
            </span>
            {stat.trend && (
              <span className="font-label text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded-lg">
                {stat.trend}
              </span>
            )}
          </div>
          <p className="font-headline font-extrabold italic text-3xl text-primary">
            {stat.value}
          </p>
          <p className="font-body text-xs text-on-surface-variant mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  )
}
