'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate } from '@staysync/shared'
import { clsx } from 'clsx'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'badge-confirmed',
  checked_in: 'badge-checked-in',
  checked_out: 'badge-checked-out',
  cancelled: 'badge-cancelled',
  no_show: 'badge-cancelled',
}

export function ArrivalsTable() {
  const supabase = createClient()

  const { data: arrivals = [], isLoading } = useQuery({
    queryKey: ['overview', 'arrivals', 'table'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id, booking_reference, status, check_in_date, check_out_date, adults, children, total_amount,
          guests(full_name, phone),
          rooms(number, type)
        `)
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('check_in_date', today)
        .order('created_at', { ascending: false })
        .limit(10)
      if (error) throw error
      return data as any[]
    },
  })

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">
        Today&apos;s Arrivals
      </h2>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : arrivals.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[32px] opacity-30 mb-2">flight_land</span>
          <p className="font-body text-sm">No arrivals scheduled for today</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider pb-3">Guest</th>
                <th className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider pb-3">Room</th>
                <th className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider pb-3">Ref</th>
                <th className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider pb-3">Status</th>
                <th className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {arrivals.map((a) => (
                <tr key={a.id} className="border-b border-outline-variant/50 hover:bg-surface-container transition-colors">
                  <td className="py-3 font-body text-sm text-on-surface">
                    {a.guests?.full_name ?? 'Unknown'}
                  </td>
                  <td className="py-3 font-label text-xs text-on-surface-variant">
                    {a.rooms?.number ?? '—'} <span className="text-on-surface-variant/50">({a.rooms?.type})</span>
                  </td>
                  <td className="py-3 font-label text-xs text-on-surface-variant">{a.booking_reference}</td>
                  <td className="py-3">
                    <span className={clsx(STATUS_BADGE[a.status] ?? 'badge')}>
                      {a.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 font-label text-xs text-on-surface text-right">
                    {formatCurrency(Number(a.total_amount))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
