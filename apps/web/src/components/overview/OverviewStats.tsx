'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function OverviewStats() {
  const supabase = createClient()

  const { data: roomStats } = useQuery({
    queryKey: ['overview', 'rooms'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('status')
        .eq('hotel_id', DEMO_HOTEL_ID)
      if (error) throw error
      const total = data.length
      const occupied = data.filter((r) => r.status === 'occupied').length
      return { total, occupied, rate: total > 0 ? Math.round((occupied / total) * 100) : 0 }
    },
  })

  const { data: revenueToday } = useQuery({
    queryKey: ['overview', 'revenue'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('invoices')
        .select('total_amount')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .gte('created_at', today)
      if (error) throw error
      const total = data.reduce((sum, inv) => sum + Number(inv.total_amount), 0)
      return total
    },
  })

  const { data: activeRequests } = useQuery({
    queryKey: ['overview', 'requests'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('service_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .in('status', ['pending', 'acknowledged', 'in_progress'])
      if (error) throw error
      return count ?? 0
    },
  })

  const { data: arrivalsToday } = useQuery({
    queryKey: ['overview', 'arrivals'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const { count, error } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('check_in_date', today)
        .in('status', ['confirmed', 'checked_in'])
      if (error) throw error
      return count ?? 0
    },
  })

  const stats = [
    {
      label: 'Occupancy',
      value: roomStats ? `${roomStats.rate}%` : '—',
      detail: roomStats ? `${roomStats.occupied}/${roomStats.total} rooms` : '',
      icon: 'bed',
      color: 'bg-primary-container text-on-primary',
    },
    {
      label: "Today's Revenue",
      value: formatCurrency(revenueToday ?? 0),
      detail: 'From invoices',
      icon: 'payments',
      color: 'bg-secondary/10 text-secondary',
    },
    {
      label: 'Active Requests',
      value: String(activeRequests ?? 0),
      detail: 'Pending + in progress',
      icon: 'support_agent',
      color: 'bg-error-container text-error',
    },
    {
      label: 'Arrivals Today',
      value: String(arrivalsToday ?? 0),
      detail: 'Expected check-ins',
      icon: 'flight_land',
      color: 'bg-surface-variant text-on-surface-variant',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="card p-5 hover:shadow-md transition-shadow duration-200"
        >
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
              <span className="material-symbols-outlined text-[20px]">
                {stat.icon}
              </span>
            </div>
          </div>
          <p className="font-headline font-extrabold italic text-3xl text-primary">
            {stat.value}
          </p>
          <p className="font-body text-xs text-on-surface-variant mt-1">{stat.label}</p>
          {stat.detail && (
            <p className="font-label text-[10px] text-on-surface-variant/60 mt-0.5">
              {stat.detail}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
