'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'
import { clsx } from 'clsx'
import { useState } from 'react'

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
  const queryClient = useQueryClient()
  const queryKey = ['rooms', 'housekeeping']

  const [assigningTaskId, setAssigningTaskId] = useState<string | null>(null)
  const [selectedStaffId, setSelectedStaffId] = useState<string>('')
  const [taskStatus, setTaskStatus] = useState<Record<string, 'idle' | 'loading' | 'success' | 'error'>>({})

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

  const { data: staff = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('staff')
        .select('id, full_name, role')
        .eq('hotel_id', DEMO_HOTEL_ID)
      if (error) throw error
      return data as { id: string; full_name: string; role: string }[]
    },
  })

  useRealtimeTable({
    table: 'housekeeping_tasks',
    queryKey,
    filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
  })

  async function handleAssign(taskId: string) {
    if (!selectedStaffId) return
    setTaskStatus((s) => ({ ...s, [taskId]: 'loading' }))
    try {
      const { data, error } = await supabase.functions.invoke('assign-housekeeping', {
        body: { task_id: taskId, staff_id: selectedStaffId },
      })
      if (error || data?.error) throw new Error(error?.message ?? data?.error ?? 'Failed')
      setTaskStatus((s) => ({ ...s, [taskId]: 'success' }))
      setAssigningTaskId(null)
      setSelectedStaffId('')
      queryClient.invalidateQueries({ queryKey: ['rooms', 'housekeeping'] })
      setTimeout(() => setTaskStatus((s) => ({ ...s, [taskId]: 'idle' })), 2000)
    } catch {
      setTaskStatus((s) => ({ ...s, [taskId]: 'error' }))
      setTimeout(() => setTaskStatus((s) => ({ ...s, [taskId]: 'idle' })), 2000)
    }
  }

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
            const isAssignable = col.status === 'pending' || col.status === 'in_progress'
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
                  {colTasks.map((task) => {
                    const isOpen = assigningTaskId === task.id
                    const status = taskStatus[task.id] ?? 'idle'
                    return (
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
                        {isAssignable && (
                          <div className="mt-2">
                            {!isOpen ? (
                              <button
                                onClick={() => {
                                  setAssigningTaskId(task.id)
                                  setSelectedStaffId('')
                                }}
                                className={clsx(
                                  'font-label text-[10px] px-2 py-0.5 rounded-full border transition-colors',
                                  status === 'success'
                                    ? 'border-green-400 text-green-600'
                                    : status === 'error'
                                    ? 'border-red-400 text-red-500'
                                    : 'border-primary/40 text-primary hover:bg-primary hover:text-on-primary'
                                )}
                              >
                                {status === 'success' ? 'Assigned!' : status === 'error' ? 'Failed' : 'Assign'}
                              </button>
                            ) : (
                              <div className="flex items-center gap-1 mt-1">
                                <select
                                  value={selectedStaffId}
                                  onChange={(e) => setSelectedStaffId(e.target.value)}
                                  className="font-label text-[10px] bg-surface-variant text-on-surface-variant rounded px-1 py-0.5 flex-1 min-w-0 border border-primary/20 outline-none"
                                >
                                  <option value="">Pick staff…</option>
                                  {staff.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.full_name}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => handleAssign(task.id)}
                                  disabled={!selectedStaffId || status === 'loading'}
                                  className="font-label text-[10px] px-2 py-0.5 rounded-full bg-primary text-on-primary disabled:opacity-40"
                                >
                                  {status === 'loading' ? '…' : 'OK'}
                                </button>
                                <button
                                  onClick={() => setAssigningTaskId(null)}
                                  className="font-label text-[10px] px-1.5 py-0.5 rounded-full text-on-surface-variant hover:text-primary"
                                >
                                  ✕
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
