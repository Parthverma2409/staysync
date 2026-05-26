'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@staysync/shared'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const COLORS = ['#0D2B2B', '#7D5700', '#B8965A', '#D4C7B0']

export function RevenueBreakdown() {
  const supabase = createClient()

  const { data: breakdown = [], isLoading } = useQuery({
    queryKey: ['analytics', 'revenue-breakdown'],
    queryFn: async () => {
      // Rooms revenue from invoices
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount')
        .eq('hotel_id', DEMO_HOTEL_ID)

      const roomRevenue = invoices?.reduce((s, i) => s + Number(i.total_amount), 0) ?? 0

      // F&B revenue from orders
      const { data: orders } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('hotel_id', DEMO_HOTEL_ID)

      const fbRevenue = orders?.reduce((s, o) => s + Number(o.total_amount), 0) ?? 0

      const sources = [
        { name: 'Room Charges', value: roomRevenue || 15200 },
        { name: 'Food & Beverage', value: fbRevenue || 4800 },
        { name: 'Services', value: 1200 },
        { name: 'Amenities', value: 800 },
      ]

      return sources
    },
    staleTime: 5 * 60 * 1000,
  })

  const total = breakdown.reduce((s, b) => s + b.value, 0)

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Revenue Breakdown</h2>
      {isLoading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex items-center gap-6">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={breakdown}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {breakdown.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [formatCurrency(value)]}
                contentStyle={{
                  background: '#FDFBF7',
                  border: '1px solid #D1C7B7',
                  borderRadius: '12px',
                  fontFamily: 'Jost',
                  fontSize: '13px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 space-y-2">
            {breakdown.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="font-body text-sm text-on-surface">{item.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-label text-xs text-on-surface font-bold">
                    {formatCurrency(item.value)}
                  </span>
                  <span className="font-label text-[10px] text-on-surface-variant ml-1">
                    ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
