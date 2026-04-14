import { Metadata } from 'next'
import { OverviewStats } from '@/components/overview/OverviewStats'
import { RoomStatusGrid } from '@/components/overview/RoomStatusGrid'
import { RequestQueue } from '@/components/overview/RequestQueue'
import { RevenueChart } from '@/components/overview/RevenueChart'
import { ArrivalsTable } from '@/components/overview/ArrivalsTable'

export const metadata: Metadata = { title: 'Overview' }

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline font-extrabold italic text-4xl text-primary tracking-tight">
          Dashboard Overview
        </h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Real-time hotel operations at a glance
        </p>
      </div>

      <OverviewStats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RoomStatusGrid />
        </div>
        <div>
          <RequestQueue />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <ArrivalsTable />
      </div>
    </div>
  )
}
