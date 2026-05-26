'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function ServiceMetrics() {
  const supabase = createClient()

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['analytics', 'serviceMetrics'],
    queryFn: async () => {
      // Total requests
      const { count: total } = await supabase
        .from('service_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)

      // Completed requests
      const { count: completed } = await supabase
        .from('service_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'completed')

      // Pending requests
      const { count: pending } = await supabase
        .from('service_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'pending')

      // By category
      const { data: catData } = await supabase
        .from('service_requests')
        .select('category')
        .eq('hotel_id', DEMO_HOTEL_ID)

      const byCat: Record<string, number> = {}
      catData?.forEach((r) => {
        byCat[r.category] = (byCat[r.category] ?? 0) + 1
      })

      const completionRate = (total ?? 0) > 0
        ? Math.round(((completed ?? 0) / (total ?? 1)) * 100)
        : 0

      return {
        total: total ?? 0,
        completed: completed ?? 0,
        pending: pending ?? 0,
        completionRate,
        byCategory: Object.entries(byCat)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5),
      }
    },
    staleTime: 5 * 60 * 1000,
  })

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

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Service Metrics</h2>
      {isLoading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-container rounded-xl p-3 text-center">
              <p className="font-headline font-extrabold italic text-2xl text-primary">
                {metrics?.total ?? 0}
              </p>
              <p className="font-label text-[10px] text-on-surface-variant uppercase">Total</p>
            </div>
            <div className="bg-surface-container rounded-xl p-3 text-center">
              <p className="font-headline font-extrabold italic text-2xl text-primary">
                {metrics?.completionRate ?? 0}%
              </p>
              <p className="font-label text-[10px] text-on-surface-variant uppercase">Completion</p>
            </div>
            <div className="bg-surface-container rounded-xl p-3 text-center">
              <p className="font-headline font-extrabold italic text-2xl text-secondary">
                {metrics?.pending ?? 0}
              </p>
              <p className="font-label text-[10px] text-on-surface-variant uppercase">Pending</p>
            </div>
          </div>

          {/* By category */}
          <div>
            <p className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2">
              By Category
            </p>
            <div className="space-y-2">
              {metrics?.byCategory.map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-2">
                  <span className="text-sm">{CATEGORY_ICONS[cat] ?? '📋'}</span>
                  <span className="font-body text-sm text-on-surface flex-1 capitalize">
                    {cat.replace('_', ' ')}
                  </span>
                  <div className="w-24 h-2 bg-surface-variant rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{
                        width: `${metrics.total > 0 ? (count / metrics.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="font-label text-xs text-on-surface-variant w-6 text-right">
                    {count}
                  </span>
                </div>
              )) ?? (
                <p className="font-body text-sm text-on-surface-variant">No data</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
