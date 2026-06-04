import { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

type TaskType = 'daily_service' | 'checkout_clean' | 'turndown' | 'deep_clean'
type TaskStatus = 'pending' | 'in_progress'
type Priority = 'urgent' | 'high' | 'normal' | 'low'

interface HousekeepingTask {
  id: string
  type: TaskType
  status: TaskStatus
  priority: Priority
  notes: string | null
  created_at: string
  rooms: { number: string } | null
}

const TASK_TYPE_META: Record<string, { icon: string; label: string }> = {
  daily_service: { icon: '🧹', label: 'Daily Service' },
  checkout_clean: { icon: '🏁', label: 'Checkout Clean' },
  turndown: { icon: '🌙', label: 'Turndown' },
  deep_clean: { icon: '🧽', label: 'Deep Clean' },
}

const PRIORITY_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700', label: 'Urgent' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'High' },
  normal: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Normal' },
  low: { bg: 'bg-gray-100', text: 'text-gray-400', label: 'Low' },
}

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'In Progress' },
}

function TaskCard({ item }: { item: HousekeepingTask }) {
  const meta = TASK_TYPE_META[item.type] ?? { icon: '🧹', label: item.type }
  const priority = PRIORITY_STYLE[item.priority] ?? PRIORITY_STYLE.normal
  const status = STATUS_STYLE[item.status] ?? STATUS_STYLE.pending
  const roomNumber = item.rooms?.number ?? '—'

  return (
    <View className="bg-surface rounded-2xl mx-4 mb-3 p-4">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <Text className="text-2xl mr-3">{meta.icon}</Text>
          <View>
            <Text className="font-headline text-lg text-on-surface leading-tight">
              Room {roomNumber}
            </Text>
            <Text className="font-body text-sm text-on-surface-variant">{meta.label}</Text>
          </View>
        </View>
        <View className={`rounded-xl px-2 py-0.5 ${status.bg}`}>
          <Text className={`font-label text-xs ${status.text}`}>{status.label}</Text>
        </View>
      </View>

      {item.notes ? (
        <Text className="font-body text-sm text-on-surface-variant mb-2" numberOfLines={2}>
          {item.notes}
        </Text>
      ) : null}

      <View className="flex-row items-center">
        <View className={`rounded-xl px-2 py-0.5 ${priority.bg}`}>
          <Text className={`font-label text-xs ${priority.text}`}>{priority.label}</Text>
        </View>
      </View>
    </View>
  )
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from('housekeeping_tasks')
      .select('id, type, status, priority, notes, created_at, rooms(number)')
      .eq('hotel_id', DEMO_HOTEL_ID)
      .in('status', ['pending', 'in_progress'])
      .order('priority', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(20)

    if (!error && data) {
      setTasks(data as unknown as HousekeepingTask[])
    }
    setLoading(false)
  }, [])

  async function onRefresh() {
    setRefreshing(true)
    await fetchTasks()
    setRefreshing(false)
  }

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 pt-6 pb-4">
        <Text className="font-headline text-3xl text-primary">My Tasks</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Your assigned tasks for today
        </Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6750A4" />
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TaskCard item={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-4xl mb-3">✅</Text>
              <Text className="font-body text-base text-on-surface-variant">
                No pending tasks
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}
