import { Metadata } from 'next'
import { OccupancyChart } from '@/components/analytics/OccupancyChart'
import { RevenueBreakdown } from '@/components/analytics/RevenueBreakdown'
import { ServiceMetrics } from '@/components/analytics/ServiceMetrics'
import { GuestSatisfaction } from '@/components/analytics/GuestSatisfaction'
import { AnalyticsKPIs } from '@/components/analytics/AnalyticsKPIs'

export const metadata: Metadata = { title: 'Analytics' }

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline font-extrabold italic text-4xl text-primary tracking-tight">
          Operational Analytics
        </h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Performance metrics and trends across all hotel operations
        </p>
      </div>

      <AnalyticsKPIs />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <OccupancyChart />
        <RevenueBreakdown />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ServiceMetrics />
        <GuestSatisfaction />
      </div>
    </div>
  )
}
