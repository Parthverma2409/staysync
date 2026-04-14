import { Metadata } from 'next'
import { RoomGrid } from '@/components/rooms/RoomGrid'
import { HousekeepingKanban } from '@/components/rooms/HousekeepingKanban'
import { MaintenanceFeed } from '@/components/rooms/MaintenanceFeed'

export const metadata: Metadata = { title: 'Rooms' }

export default function RoomsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline font-extrabold italic text-4xl tracking-tight two-tone-text">
          Room Management
        </h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Live room status, housekeeping queue, and maintenance
        </p>
      </div>

      <RoomGrid />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <HousekeepingKanban />
        </div>
        <div>
          <MaintenanceFeed />
        </div>
      </div>
    </div>
  )
}
