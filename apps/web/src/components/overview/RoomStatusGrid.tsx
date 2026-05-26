'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { clsx } from 'clsx'
import { ROOM_STATUS_LABELS } from '@staysync/shared'
import type { RoomStatus } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_STYLES: Record<RoomStatus, string> = {
  occupied: 'bg-primary-container border-primary text-on-primary',
  vacant_clean: 'bg-surface-container border-outline-variant text-on-surface-variant',
  vacant_dirty: 'bg-secondary/10 border-secondary/30 text-secondary',
  out_of_order: 'bg-error-container border-error text-error',
  maintenance: 'bg-error-container/50 border-error/30 text-error',
}

export function RoomStatusGrid() {
  const supabase = createClient()
  const queryKey = ['overview', 'roomGrid']

  const { data: rooms = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('id, number, floor, type, status')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .order('number', { ascending: true })
      if (error) throw error
      return data as { id: string; number: string; floor: number; type: string; status: RoomStatus }[]
    },
  })

  useRealtimeTable({
    table: 'rooms',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">Room Status</h2>
        <div className="flex items-center gap-3 flex-wrap">
          {(Object.entries(ROOM_STATUS_LABELS) as [RoomStatus, string][]).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={clsx('w-2.5 h-2.5 rounded-sm border', STATUS_STYLES[key])} />
              <span className="font-label text-[10px] text-on-surface-variant">{label}</span>
            </div>
          ))}
        </div>
      </div>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-6 gap-2">
          {rooms.map((room) => (
            <button
              key={room.id}
              title={`Room ${room.number} — ${ROOM_STATUS_LABELS[room.status]} — ${room.type}`}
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
      )}
    </div>
  )
}
