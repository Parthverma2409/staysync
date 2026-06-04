import { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

type Priority = 'urgent' | 'high' | 'normal' | 'low'
type Status = 'pending' | 'acknowledged' | 'in_progress'
type Category = 'housekeeping' | 'maintenance' | 'food_beverage' | 'concierge' | 'other'

interface ServiceRequest {
  id: string
  category: Category
  description: string
  status: Status
  priority: Priority
  created_at: string
  booking_id: string | null
}

const CATEGORY_ICON: Record<string, string> = {
  housekeeping: '🧹',
  maintenance: '🔧',
  food_beverage: '🍽️',
  concierge: '🛎️',
  other: '📋',
}

const PRIORITY_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700', label: 'Urgent' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'High' },
  normal: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Normal' },
  low: { bg: 'bg-gray-100', text: 'text-gray-400', label: 'Low' },
}

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
  acknowledged: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Acknowledged' },
  in_progress: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'In Progress' },
}

function timeAgo(isoDate: string): string {
  const diff = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function RequestCard({ item }: { item: ServiceRequest }) {
  const priority = PRIORITY_STYLE[item.priority] ?? PRIORITY_STYLE.normal
  const status = STATUS_STYLE[item.status] ?? STATUS_STYLE.pending
  const icon = CATEGORY_ICON[item.category] ?? '📋'
  const categoryLabel = item.category.replace(/_/g, ' ')

  return (
    <View className="bg-surface rounded-2xl mx-4 mb-3 p-4">
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-row items-center flex-1">
          <Text className="text-2xl mr-3">{icon}</Text>
          <View className="flex-1">
            <Text className="font-label text-xs text-on-surface-variant capitalize mb-0.5">
              {categoryLabel}
            </Text>
            <Text className="font-body text-sm text-on-surface" numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        </View>
        <Text className="font-label text-xs text-on-surface-variant ml-2">
          {timeAgo(item.created_at)}
        </Text>
      </View>

      <View className="flex-row items-center gap-2 mt-1">
        <View className={`rounded-xl px-2 py-0.5 ${priority.bg}`}>
          <Text className={`font-label text-xs ${priority.text}`}>{priority.label}</Text>
        </View>
        <View className={`rounded-xl px-2 py-0.5 ${status.bg}`}>
          <Text className={`font-label text-xs ${status.text}`}>{status.label}</Text>
        </View>
      </View>
    </View>
  )
}

export default function RequestsScreen() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchRequests = useCallback(async () => {
    const { data, error } = await supabase
      .from('service_requests')
      .select('id, category, description, status, priority, created_at, booking_id')
      .eq('hotel_id', DEMO_HOTEL_ID)
      .in('status', ['pending', 'acknowledged', 'in_progress'])
      .order('priority', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(30)

    if (!error && data) {
      setRequests(data as ServiceRequest[])
    }
    setLoading(false)
  }, [])

  async function onRefresh() {
    setRefreshing(true)
    await fetchRequests()
    setRefreshing(false)
  }

  // Initial fetch
  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('service_requests_staff')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'service_requests',
          filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
        },
        () => {
          fetchRequests()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchRequests])

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 pt-6 pb-4">
        <Text className="font-headline text-3xl text-primary">Requests</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Incoming service requests
        </Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6750A4" />
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <RequestCard item={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-4xl mb-3">✅</Text>
              <Text className="font-body text-base text-on-surface-variant">
                No active requests
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}
