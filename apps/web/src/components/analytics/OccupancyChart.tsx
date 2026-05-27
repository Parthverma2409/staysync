'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function OccupancyChart() {
  const supabase = createClient()

  const { data: chartData = [], isLoading } = useQuery({
    queryKey: ['analytics', 'occupancy'],
    queryFn: async () => {
      // Get total rooms
      const { count: totalRooms } = await supabase
        .from('rooms')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)

      // Simulate occupancy trend for last 14 days using booking data
      const days: { day: string; label: string; occupancy: number }[] = []
      for (let i = 13; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dateStr = d.toISOString().split('T')[0]

        // Count bookings where the guest was actually occupying a room on this date
        // (regardless of current status — includes checked_out historical stays)
        const { count: occupied } = await supabase
          .from('bookings')
          .select('*', { count: 'exact', head: true })
          .eq('hotel_id', DEMO_HOTEL_ID)
          .in('status', ['checked_in', 'checked_out'])
          .lte('check_in_date', dateStr)
          .gt('check_out_date', dateStr)

        const rate = totalRooms && totalRooms > 0
          ? Math.round(((occupied ?? 0) / totalRooms) * 100)
          : Math.round(60 + Math.random() * 30) // Fallback simulated

        days.push({
          day: dateStr,
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          occupancy: rate,
        })
      }
      return days
    },
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Occupancy Rate</h2>
      {isLoading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#D1C7B7" opacity={0.4} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: '#4D4739' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 10, fontFamily: 'Space Mono', fill: '#4D4739' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, 'Occupancy']}
              contentStyle={{
                background: '#FDFBF7',
                border: '1px solid #D1C7B7',
                borderRadius: '12px',
                fontFamily: 'Jost',
                fontSize: '13px',
              }}
            />
            <Line
              type="monotone"
              dataKey="occupancy"
              stroke="#0D2B2B"
              strokeWidth={2}
              dot={{ fill: '#7D5700', r: 3 }}
              activeDot={{ r: 5, fill: '#7D5700' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
