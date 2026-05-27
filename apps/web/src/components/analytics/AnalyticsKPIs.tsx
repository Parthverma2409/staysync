'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function AnalyticsKPIs() {
  const supabase = createClient()

  const { data } = useQuery({
    queryKey: ['analytics', 'kpis'],
    queryFn: async () => {
      // Revenue last 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString()
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, created_at')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .gte('created_at', thirtyDaysAgo)

      const revenue30d = invoices?.reduce((s, i) => s + Number(i.total_amount), 0) ?? 0

      // All-time revenue
      const { data: allInvoices } = await supabase
        .from('invoices')
        .select('total_amount')
        .eq('hotel_id', DEMO_HOTEL_ID)

      const revenueTotal = allInvoices?.reduce((s, i) => s + Number(i.total_amount), 0) ?? 0

      // Current occupancy
      const { data: rooms } = await supabase
        .from('rooms')
        .select('status')
        .eq('hotel_id', DEMO_HOTEL_ID)

      const totalRooms = rooms?.length ?? 0
      const occupied = rooms?.filter(r => r.status === 'occupied').length ?? 0
      const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0

      // Total bookings this month
      const monthStart = new Date()
      monthStart.setDate(1)
      monthStart.setHours(0, 0, 0, 0)
      const { count: bookingsThisMonth } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .gte('created_at', monthStart.toISOString())

      // Avg nightly rate (from invoices with room line items)
      const avgRate = invoices && invoices.length > 0
        ? Math.round(revenue30d / Math.max(1, invoices.length))
        : 0

      return {
        revenue30d,
        revenueTotal,
        occupancyRate,
        occupied,
        totalRooms,
        bookingsThisMonth: bookingsThisMonth ?? 0,
        avgRate,
      }
    },
    staleTime: 5 * 60 * 1000,
  })

  const kpis = [
    {
      label: 'Revenue (30 days)',
      value: formatCurrency(data?.revenue30d ?? 0),
      icon: 'payments',
      sub: `Total: ${formatCurrency(data?.revenueTotal ?? 0)}`,
    },
    {
      label: 'Occupancy Rate',
      value: `${data?.occupancyRate ?? 0}%`,
      icon: 'hotel',
      sub: `${data?.occupied ?? 0} / ${data?.totalRooms ?? 0} rooms`,
    },
    {
      label: 'Bookings This Month',
      value: String(data?.bookingsThisMonth ?? 0),
      icon: 'book_online',
      sub: 'New reservations',
    },
    {
      label: 'Avg Invoice Value',
      value: formatCurrency(data?.avgRate ?? 0),
      icon: 'receipt_long',
      sub: 'Last 30 days',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((k) => (
        <div key={k.label} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">{k.icon}</span>
            </div>
          </div>
          <p className="font-headline font-extrabold italic text-2xl text-primary">{k.value}</p>
          <p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mt-0.5">
            {k.label}
          </p>
          <p className="font-body text-xs text-on-surface-variant/70 mt-1">{k.sub}</p>
        </div>
      ))}
    </div>
  )
}
