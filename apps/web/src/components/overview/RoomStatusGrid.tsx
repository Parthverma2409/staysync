'use client'

import { clsx } from 'clsx'
import { ROOM_STATUS_LABELS } from '@staysync/shared'
import type { RoomStatus } from '@staysync/shared'

// TODO: Replace with useQuery from Supabase
const PLACEHOLDER_ROOMS = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  number: String(100 + i + 1),
  status: (['occupied', 'vacant_clean', 'vacant_dirty', 'maintenance', 'occupied', 'occupied'][
    i % 6
  ] ?? 'occupied') as RoomStatus,
}))

const STATUS_STYLES: Record<RoomStatus, string> = {
  occupied: 'bg-primary-container border-primary text-on-primary',
  vacant_clean: 'bg-surface-container border-outline-variant text-on-surface-variant',
  vacant_dirty: 'bg-secondary/10 border-secondary/30 text-secondary',
  out_of_order: 'bg-error-container border-error text-error',
  maintenance: 'bg-error-container/50 border-error/30 text-error',
}

export function RoomStatusGrid() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">Room Status</h2>
        <div className="flex items-center gap-3 flex-wrap">
          {(Object.entries(ROOM_STATUS_LABELS) as [RoomStatus, string][]).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={clsx('w-2.5 h-2.5 rounded-sm', STATUS_STYLES[key])} />
              <span className="font-label text-[10px] text-on-surface-variant">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {PLACEHOLDER_ROOMS.map((room) => (
          <button
            key={room.id}
            className={clsx(
              'aspect-square rounded-lg border text-[11px] font-label font-bold',
              'flex items-center justify-center transition-all duration-150 hover:scale-105',
              STATUS_STYLES[room.status]
            )}
          >
            {room.number}
          </button>
        ))}
      </div>
    </div>
  )
}
