'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@staysync/shared'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

function formatDayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short' })
}

export function RevenueChart() {
  const supabase = createClient()
  const last7 = getLast7Days()

  const { data: chartData = [], isLoading } = useQuery({
    queryKey: ['overview', 'revenueChart'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('total_amount, created_at')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .gte('created_at', last7[0])
      if (error) throw error

      // Aggregate by day
      const byDay: Record<string, number> = {}
      last7.forEach((d) => (byDay[d] = 0))
      data.forEach((inv) => {
        const day = inv.created_at.split('T')[0]
        if (byDay[day] !== undefined) {
          byDay[day] += Number(inv.total_amount)
        }
      })

      return last7.map((d) => ({
        day: formatDayLabel(d),
        revenue: Math.round(byDay[d] * 100) / 100,
      }))
    },
  })

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Revenue — Last 7 Days</h2>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D1C7B7" opacity={0.4} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fontFamily: 'Space Mono', fill: '#4D4739' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: '#4D4739' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), 'Revenue']}
              contentStyle={{
                background: '#FDFBF7',
                border: '1px solid #D1C7B7',
                borderRadius: '12px',
                fontFamily: 'Jost',
                fontSize: '13px',
              }}
            />
            <Bar dataKey="revenue" fill="#7D5700" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
