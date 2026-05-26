'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { formatDateTime } from '@staysync/shared'
import { clsx } from 'clsx'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const PRIORITY_STYLES = {
  urgent: 'bg-error text-on-error',
  high: 'bg-error-container text-error',
  normal: 'bg-secondary/10 text-secondary',
  low: 'bg-surface-variant text-on-surface-variant',
}

const CATEGORY_ICONS: Record<string, string> = {
  housekeeping: '🧹',
  maintenance: '🔧',
  room_supplies: '📦',
  food_beverage: '🍽️',
  concierge: '🛎️',
  transportation: '🚗',
  technical: '💻',
  other: '📋',
}

export function RequestQueue() {
  const supabase = createClient()
  const queryKey = ['overview', 'liveRequests']

  const { data: requests = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_requests')
        .select('id, category, description, priority, status, created_at, booking_id')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .in('status', ['pending', 'acknowledged', 'in_progress'])
        .order('created_at', { ascending: false })
        .limit(10)
      if (error) throw error
      return data
    },
  })

  useRealtimeTable({
    table: 'service_requests',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  const activeCount = requests.length

  return (
    <div className="card p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">Live Requests</h2>
        <span className={clsx(
          'badge',
          activeCount > 0 ? 'bg-error text-on-error' : 'bg-surface-variant text-on-surface-variant'
        )}>
          {activeCount}
        </span>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <p className="font-body text-sm text-on-surface-variant text-center py-8">
          No active requests — all clear ✓
        </p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-hide">
          {requests.map((req) => (
            <div
              key={req.id}
              className="flex items-start gap-3 p-3 rounded-xl bg-surface-container hover:bg-surface-variant transition-colors duration-150"
            >
              <span className="text-lg mt-0.5">
                {CATEGORY_ICONS[req.category] ?? '📋'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-body text-sm text-on-surface truncate">
                    {req.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={clsx(
                    'px-1.5 py-0.5 rounded text-[10px] font-label font-bold uppercase',
                    PRIORITY_STYLES[req.priority as keyof typeof PRIORITY_STYLES] ?? PRIORITY_STYLES.normal
                  )}>
                    {req.priority}
                  </span>
                  <span className="font-label text-[10px] text-on-surface-variant">
                    {req.status.replace('_', ' ')}
                  </span>
                  <span className="font-label text-[10px] text-on-surface-variant/60">
                    {formatDateTime(req.created_at)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
