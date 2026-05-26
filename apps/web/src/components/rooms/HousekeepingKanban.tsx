'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { clsx } from 'clsx'
import { formatDateTime } from '@staysync/shared'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'pending', label: 'Pending', color: 'border-secondary/30' },
  { status: 'in_progress', label: 'In Progress', color: 'border-primary/30' },
  { status: 'completed', label: 'Completed', color: 'border-green-300' },
]

const TYPE_LABELS: Record<string, string> = {
  daily_service: '🧹 Daily',
  checkout_clean: '🏁 Checkout',
  turndown: '🌙 Turndown',
  deep_clean: '🧽 Deep Clean',
  maintenance_prep: '🔧 Maint. Prep',
}

export function HousekeepingKanban() {
  const supabase = createClient()
  const queryKey = ['rooms', 'housekeeping']

  const { data: tasks = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('housekeeping_tasks')
        .select('id, type, status, priority, notes, created_at, rooms(number)')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .in('status', ['pending', 'in_progress', 'completed'])
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(30)
      if (error) throw error
      return data as any[]
    },
  })

  useRealtimeTable({
    table: 'housekeeping_tasks',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Housekeeping Queue</h2>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[32px] opacity-30 mb-2">cleaning_services</span>
          <p className="font-body text-sm">No housekeeping tasks</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status)
            return (
              <div key={col.status}>
                <div className={clsx('border-b-2 pb-2 mb-3', col.color)}>
                  <div className="flex items-center justify-between">
                    <p className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                      {col.label}
                    </p>
                    <span className="font-label text-[10px] bg-surface-variant text-on-surface-variant px-1.5 py-0.5 rounded-full">
                      {colTasks.length}
                    </span>
                  </div>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-surface-container rounded-xl p-3 hover:bg-surface-variant transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-label font-bold text-xs text-primary">
                          Rm {task.rooms?.number ?? '?'}
                        </span>
                        <span className="font-label text-[9px] text-on-surface-variant">
                          P{task.priority}
                        </span>
                      </div>
                      <p className="font-body text-xs text-on-surface-variant">
                        {TYPE_LABELS[task.type] ?? task.type}
                      </p>
                      {task.notes && (
                        <p className="font-body text-[10px] text-on-surface-variant/60 mt-1 truncate">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
