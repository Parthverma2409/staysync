'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { formatDateTime } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function MaintenanceFeed() {
  const supabase = createClient()
  const queryKey = ['rooms', 'maintenance']

  const { data: requests = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_requests')
        .select('id, description, status, priority, created_at, booking_id')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('category', 'maintenance')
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

  return (
    <div className="card p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-[20px] text-secondary">build</span>
        <h2 className="font-headline font-bold text-xl text-primary">Maintenance</h2>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <p className="font-body text-sm text-on-surface-variant text-center py-8">
          No maintenance requests
        </p>
      ) : (
        <div className="space-y-3 max-h-72 overflow-y-auto scrollbar-hide">
          {requests.map((req) => (
            <div
              key={req.id}
              className="p-3 rounded-xl bg-surface-container border-l-2 border-secondary/40"
            >
              <p className="font-body text-sm text-on-surface line-clamp-2">
                {req.description}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="font-label text-[10px] text-on-surface-variant uppercase">
                  {req.status.replace('_', ' ')}
                </span>
                <span className="font-label text-[10px] text-on-surface-variant/60">
                  {formatDateTime(req.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
