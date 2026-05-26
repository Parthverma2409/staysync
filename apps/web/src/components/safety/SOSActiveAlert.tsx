'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { SOS_TIER_CONFIG } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function SOSActiveAlert() {
  const supabase = createClient()
  const queryKey = ['safety', 'activeAlert']

  const { data: activeAlert } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sos_alerts')
        .select('id, tier, status, location, notes, created_at')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      return data
    },
    refetchInterval: 5000,
  })

  useRealtimeTable({
    table: 'sos_alerts',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  if (!activeAlert) return null

  const tierNum = Number(activeAlert.tier) as 1 | 2 | 3
  const tierConfig = SOS_TIER_CONFIG[tierNum]

  return (
    <div className="bg-error text-on-error px-6 py-4 rounded-2xl flex items-center gap-4 animate-pulse">
      <div className="w-12 h-12 rounded-full bg-on-error/20 flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-[28px]">emergency</span>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="font-headline font-bold text-xl">
            {tierConfig?.label ?? 'SOS Alert'} — ACTIVE
          </p>
          <span className="px-2 py-0.5 bg-on-error/20 rounded-full font-label text-xs font-bold">
            TIER {activeAlert.tier}
          </span>
        </div>
        <p className="font-body text-sm opacity-80 mt-0.5">
          {activeAlert.location ?? 'Location unknown'} • {activeAlert.notes ?? 'No details provided'}
        </p>
      </div>
      <button className="px-4 py-2 bg-on-error text-error rounded-xl font-headline font-bold text-sm hover:bg-on-error/90 transition-colors shrink-0">
        Acknowledge
      </button>
    </div>
  )
}
