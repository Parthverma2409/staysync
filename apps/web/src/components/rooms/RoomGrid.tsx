'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { clsx } from 'clsx'
import { ROOM_STATUS_LABELS } from '@staysync/shared'
import type { RoomStatus, RoomType } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_STYLES: Record<RoomStatus, string> = {
  occupied: 'bg-primary-container border-primary text-on-primary',
  vacant_clean: 'bg-surface-container-lowest border-green-300 text-green-700',
  vacant_dirty: 'bg-secondary/10 border-secondary/30 text-secondary',
  out_of_order: 'bg-error-container border-error text-error',
  maintenance: 'bg-error-container/50 border-error/30 text-error',
}

const TYPE_LABELS: Record<RoomType, string> = {
  standard: 'STD',
  deluxe: 'DLX',
  suite: 'STE',
  presidential: 'PRES',
}

interface RoomData {
  id: string
  number: string
  floor: number
  type: RoomType
  status: RoomStatus
  base_price_per_night: number
}

export function RoomGrid() {
  const supabase = createClient()
  const queryKey = ['rooms', 'grid']

  const { data: rooms = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('id, number, floor, type, status, base_price_per_night')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .order('number', { ascending: true })
      if (error) throw error
      return data as RoomData[]
    },
  })

  useRealtimeTable({
    table: 'rooms',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  // Group by floor
  const floors = rooms.reduce<Record<number, RoomData[]>>((acc, room) => {
    if (!acc[room.floor]) acc[room.floor] = []
    acc[room.floor].push(room)
    return acc
  }, {})

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">All Rooms</h2>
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
        <div className="space-y-4">
          {Object.entries(floors)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([floor, floorRooms]) => (
              <div key={floor}>
                <p className="font-label text-xs text-on-surface-variant mb-2 uppercase tracking-wider">
                  Floor {floor}
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {floorRooms.map((room) => (
                    <button
                      key={room.id}
                      title={`Room ${room.number} · ${room.type} · $${room.base_price_per_night}/night`}
                      className={clsx(
                        'rounded-xl border p-3 text-left transition-all duration-150 hover:scale-[1.03] hover:shadow-sm',
                        STATUS_STYLES[room.status]
                      )}
                    >
                      <p className="font-label font-bold text-sm">{room.number}</p>
                      <p className="font-label text-[9px] opacity-70 mt-0.5">
                        {TYPE_LABELS[room.type]} · ${room.base_price_per_night}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
