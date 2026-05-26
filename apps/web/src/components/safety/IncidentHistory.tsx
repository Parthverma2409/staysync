'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatDateTime } from '@staysync/shared'
import { clsx } from 'clsx'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_STYLES: Record<string, string> = {
  resolved: 'text-green-700 bg-green-50',
  false_alarm: 'text-on-surface-variant bg-surface-variant',
  acknowledged: 'text-secondary bg-secondary/10',
  active: 'text-error bg-error-container',
}

export function IncidentHistory() {
  const supabase = createClient()

  const { data: incidents = [], isLoading } = useQuery({
    queryKey: ['safety', 'incidents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sos_alerts')
        .select('id, tier, status, location, notes, resolution_notes, created_at, resolved_at')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .in('status', ['resolved', 'false_alarm'])
        .order('created_at', { ascending: false })
        .limit(20)
      if (error) throw error
      return data
    },
  })

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Incident History</h2>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : incidents.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[32px] opacity-30 mb-2">verified_user</span>
          <p className="font-body text-sm">No past incidents recorded</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <div key={inc.id} className="p-3 rounded-xl bg-surface-container flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-variant flex items-center justify-center shrink-0 mt-0.5">
                <span className="font-label font-bold text-xs text-on-surface-variant">T{inc.tier}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={clsx(
                    'px-1.5 py-0.5 rounded text-[10px] font-label font-bold uppercase',
                    STATUS_STYLES[inc.status] ?? ''
                  )}>
                    {inc.status.replace('_', ' ')}
                  </span>
                  <span className="font-label text-[10px] text-on-surface-variant/60">
                    {formatDateTime(inc.created_at)}
                  </span>
                </div>
                {inc.location && (
                  <p className="font-body text-sm text-on-surface">{inc.location}</p>
                )}
                {inc.resolution_notes && (
                  <p className="font-body text-xs text-on-surface-variant mt-1">
                    Resolution: {inc.resolution_notes}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
