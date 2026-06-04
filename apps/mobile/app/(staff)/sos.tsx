import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

interface SosAlert {
  id: string
  tier: number
  status: string
  location: string | null
  notes: string | null
  latitude: number | null
  longitude: number | null
  created_at: string
  bookings: { booking_reference: string; rooms: { number: string } | null } | null
}

const TIER_META: Record<number, { label: string; bg: string; text: string; icon: string }> = {
  1: { label: 'Tier 1 · Assistance', bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '🔔' },
  2: { label: 'Tier 2 · Urgent', bg: 'bg-orange-100', text: 'text-orange-800', icon: '⚠️' },
  3: { label: 'Tier 3 · Emergency', bg: 'bg-red-100', text: 'text-red-800', icon: '🆘' },
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function SOSScreen() {
  const { user } = useAuthStore()
  const [alerts, setAlerts] = useState<SosAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [resolvingId, setResolvingId] = useState<string | null>(null)

  const fetchAlerts = useCallback(async () => {
    const { data } = await supabase
      .from('sos_alerts')
      .select(
        'id, tier, status, location, notes, latitude, longitude, created_at, bookings(booking_reference, rooms(number))'
      )
      .eq('hotel_id', DEMO_HOTEL_ID)
      .in('status', ['active', 'acknowledged'])
      .order('tier', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50)
    setAlerts((data as unknown as SosAlert[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  // Realtime: refetch on any SOS change for this hotel
  useEffect(() => {
    const channel = supabase
      .channel('sos_alerts_staff')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sos_alerts',
          filter: `hotel_id=eq.${DEMO_HOTEL_ID}`,
        },
        () => fetchAlerts()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchAlerts])

  async function onRefresh() {
    setRefreshing(true)
    await fetchAlerts()
    setRefreshing(false)
  }

  function confirmResolve(alert: SosAlert) {
    Alert.alert(
      'Resolve alert?',
      `Mark the ${TIER_META[alert.tier]?.label ?? 'SOS'} alert as resolved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Resolve', style: 'destructive', onPress: () => resolve(alert.id) },
      ]
    )
  }

  async function resolve(alertId: string) {
    setResolvingId(alertId)
    const { data, error } = await supabase.functions.invoke('sos-resolve', {
      body: { alert_id: alertId, resolved_by: user?.id },
    })
    setResolvingId(null)
    if (error || data?.error) {
      Alert.alert('Error', error?.message ?? data?.error ?? 'Could not resolve alert')
    } else {
      // Optimistic removal; realtime will reconcile
      setAlerts((prev) => prev.filter((a) => a.id !== alertId))
    }
  }

  function renderItem({ item }: { item: SosAlert }) {
    const tier = TIER_META[item.tier] ?? TIER_META[1]
    const room = item.bookings?.rooms?.number
    const isResolving = resolvingId === item.id
    return (
      <View className="bg-surface rounded-2xl mx-4 mb-3 p-4">
        <View className="flex-row items-center justify-between mb-2">
          <View className={`rounded-xl px-2.5 py-1 ${tier.bg}`}>
            <Text className={`font-label text-xs ${tier.text}`}>
              {tier.icon} {tier.label}
            </Text>
          </View>
          <Text className="font-label text-xs text-on-surface-variant">{timeAgo(item.created_at)}</Text>
        </View>

        <Text className="font-headline text-lg text-on-surface">
          {room ? `Room ${room}` : 'Unknown location'}
          {item.bookings?.booking_reference ? ` · ${item.bookings.booking_reference}` : ''}
        </Text>

        {item.location ? (
          <Text className="font-body text-sm text-on-surface-variant mt-0.5">📍 {item.location}</Text>
        ) : null}
        {item.notes ? (
          <Text className="font-body text-sm text-on-surface-variant mt-1">{item.notes}</Text>
        ) : null}

        {item.status === 'acknowledged' && (
          <Text className="font-label text-xs text-blue-700 mt-2">● Acknowledged</Text>
        )}

        <TouchableOpacity
          disabled={isResolving}
          onPress={() => confirmResolve(item)}
          className={`mt-3 rounded-xl py-2.5 items-center ${isResolving ? 'bg-primary/40' : 'bg-primary'}`}
        >
          {isResolving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-headline text-sm text-on-primary">Mark Resolved</Text>
          )}
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6 pb-4">
        <Text className="font-headline text-3xl text-primary">SOS Alerts</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Active and acknowledged emergencies
        </Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6750A4" />
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-4xl mb-3">🟢</Text>
              <Text className="font-body text-base text-on-surface-variant">All clear — no active alerts</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}
